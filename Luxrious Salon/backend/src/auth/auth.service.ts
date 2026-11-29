import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { CookieOptions } from 'express';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { AppConfig } from '../config/app-config.service';
import { INITIAL_ADMIN_SETUP_LOCK_KEY } from '../common/constants';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { AuthContext, SessionAdmin } from './auth.types';
import { dummyHash, hashPassword, passwordProblem, verifyPassword } from './password';
import type { SetupAdminDto } from './dto/setup-admin.dto';

const LOCKOUT_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000;

interface FailedAttempts {
  count: number;
  firstAt: number;
}

@Injectable()
export class AuthService {
  /** Wrong-password counts per email (kept in memory; resets when the server restarts). */
  private readonly failedAttempts = new Map<string, FailedAttempts>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: AppConfig,
  ) {}

  // ---------- Login / logout ----------

  async isInitialSetupAvailable(): Promise<boolean> {
    return (await this.prisma.admin.count()) === 0;
  }

  async setupInitialAdmin(dto: SetupAdminDto): Promise<{ created: true }> {
    const email = dto.email.trim().toLowerCase();
    const name = dto.name.trim();
    const passwordIssue = passwordProblem(dto.password);
    if (passwordIssue) {
      throw new BadRequestException({ message: passwordIssue, details: { password: [passwordIssue] } });
    }

    const passwordHash = await hashPassword(dto.password);

    try {
      await this.prisma.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(${INITIAL_ADMIN_SETUP_LOCK_KEY})`;

        if ((await tx.admin.count()) !== 0) {
          throw new ConflictException('Admin account is already configured. Please log in.');
        }

        await tx.admin.create({
          data: { name, email, passwordHash, role: 'OWNER' },
        });
      }, { maxWait: 30_000, timeout: 30_000 });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Admin account is already configured. Please log in.');
      }
      throw error;
    }

    return { created: true };
  }

  async login(
    email: string,
    password: string,
    meta: { ipAddress?: string; userAgent?: string; rememberMe?: boolean },
  ): Promise<{ token: string; expiresAt: Date; context: AuthContext }> {
    const key = email.trim().toLowerCase();
    this.assertNotLocked(key);

    const admin = await this.prisma.admin.findUnique({ where: { email: key } });
    // Always run a password check (even for unknown emails) so replies take the same time.
    const passwordOk = await verifyPassword(admin?.passwordHash ?? (await dummyHash()), password);

    if (!admin || !admin.isActive || !passwordOk) {
      this.recordFailure(key);
      throw new UnauthorizedException('Email or password is incorrect.');
    }
    this.failedAttempts.delete(key);

    const token = randomBytes(32).toString('base64url');
    const ttlHours = meta.rememberMe ? 30 * 24 : this.config.sessionTtlHours;
    const expiresAt = new Date(Date.now() + ttlHours * 60 * 60 * 1000);

    const [, session] = await this.prisma.$transaction([
      this.prisma.session.deleteMany({ where: { adminId: admin.id, expiresAt: { lt: new Date() } } }),
      this.prisma.session.create({
        data: {
          tokenHash: hashToken(token),
          adminId: admin.id,
          expiresAt,
          ipAddress: meta.ipAddress?.slice(0, 64),
          userAgent: meta.userAgent?.slice(0, 512),
        },
      }),
      this.prisma.admin.update({ where: { id: admin.id }, data: { lastLoginAt: new Date() } }),
    ]);

    return { token, expiresAt, context: { sessionId: session.id, admin: toSessionAdmin(admin) } };
  }

  /** Looks up the session behind a cookie. Returns null if it's unknown, expired or the admin is disabled. */
  async validateToken(token: string): Promise<AuthContext | null> {
    if (!token || token.length > 200) return null;
    const session = await this.prisma.session.findUnique({
      where: { tokenHash: hashToken(token) },
      include: { admin: true },
    });
    if (!session) return null;
    if (session.expiresAt <= new Date() || !session.admin.isActive) {
      await this.prisma.session.deleteMany({ where: { id: session.id } });
      return null;
    }
    return { sessionId: session.id, admin: toSessionAdmin(session.admin) };
  }

  async logout(sessionId: string): Promise<void> {
    await this.prisma.session.deleteMany({ where: { id: sessionId } });
  }

  /** Signs the admin out on every device. */
  async logoutEverywhere(adminId: string): Promise<void> {
    await this.prisma.session.deleteMany({ where: { adminId } });
  }

  async changePassword(context: AuthContext, currentPassword: string, newPassword: string): Promise<void> {
    const admin = await this.prisma.admin.findUniqueOrThrow({ where: { id: context.admin.id } });
    if (!(await verifyPassword(admin.passwordHash, currentPassword))) {
      throw new BadRequestException({ message: 'Your current password is incorrect.', details: { currentPassword: ['Your current password is incorrect.'] } });
    }
    const problem = passwordProblem(newPassword);
    if (problem) throw new BadRequestException({ message: problem, details: { newPassword: [problem] } });
    if (currentPassword === newPassword) {
      const message = 'Choose a password different from your current one.';
      throw new BadRequestException({ message, details: { newPassword: [message] } });
    }

    await this.prisma.$transaction([
      this.prisma.admin.update({ where: { id: admin.id }, data: { passwordHash: await hashPassword(newPassword) } }),
      // Keep this login, sign out every other device.
      this.prisma.session.deleteMany({ where: { adminId: admin.id, NOT: { id: context.sessionId } } }),
    ]);
  }

  // ---------- CSRF protection ----------

  /** A token tied to this login session; the admin panel must send it back with every change. */
  csrfTokenFor(sessionId: string): string {
    return createHmac('sha256', this.config.csrfSecret).update(`csrf:${sessionId}`).digest('base64url');
  }

  verifyCsrfToken(sessionId: string, provided: string): boolean {
    const expected = Buffer.from(this.csrfTokenFor(sessionId));
    const actual = Buffer.from(provided);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  }

  // ---------- Cookie settings ----------

  cookieOptions(expiresAt?: Date): CookieOptions {
    return {
      httpOnly: true, // page scripts can't read it
      secure: this.config.cookieSecure, // HTTPS only (production)
      sameSite: 'strict', // never sent from other websites
      path: '/',
      ...(expiresAt ? { expires: expiresAt } : {}),
    };
  }

  // ---------- Lockout after repeated wrong passwords ----------

  private assertNotLocked(key: string): void {
    const entry = this.failedAttempts.get(key);
    if (!entry) return;
    if (Date.now() - entry.firstAt > LOCKOUT_WINDOW_MS) {
      this.failedAttempts.delete(key);
      return;
    }
    if (entry.count >= LOCKOUT_ATTEMPTS) {
      throw new HttpException('Too many unsuccessful attempts. Please wait 15 minutes and try again.', HttpStatus.TOO_MANY_REQUESTS);
    }
  }

  private recordFailure(key: string): void {
    if (this.failedAttempts.size > 5000) this.failedAttempts.clear(); // memory safety
    const entry = this.failedAttempts.get(key);
    if (!entry || Date.now() - entry.firstAt > LOCKOUT_WINDOW_MS) {
      this.failedAttempts.set(key, { count: 1, firstAt: Date.now() });
    } else {
      entry.count += 1;
    }
  }
}

/** Only a hash of the login token is stored, so a database leak can't be used to log in. */
function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

function toSessionAdmin(admin: SessionAdmin): SessionAdmin {
  return { id: admin.id, email: admin.email, name: admin.name, role: admin.role };
}
