import { cookies } from "next/headers";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { type AdminRole, Prisma } from "@/lib/generated/prisma/client";
import { CSRF_HEADER, INITIAL_ADMIN_SETUP_LOCK_KEY, SESSION_COOKIE } from "./constants";
import { settings } from "./env";
import { HttpError } from "./http";
import { db } from "./db";
import { dummyHash, hashPassword, MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH, passwordProblem, verifyPassword } from "./password";

const LOCKOUT_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000;

/** Wrong-password counts per email (in memory, like the rate limits). */
const failedAttempts = new Map<string, { count: number; firstAt: number }>();

export interface SessionAdmin {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
}

export interface AuthContext {
  sessionId: string;
  admin: SessionAdmin;
}

// ---------- Input rules ----------

export const loginSchema = z.strictObject({
  email: z.string().trim().max(254).pipe(z.email({ error: "Please enter a valid email address." })),
  password: z.string().min(1, { error: "Please enter your password." }).max(MAX_PASSWORD_LENGTH),
  rememberMe: z.boolean().optional(),
});

export const setupSchema = z.strictObject({
  name: z.string().trim().min(2, { error: "Please enter your name." }).max(120),
  email: z.string().trim().max(254).pipe(z.email({ error: "Please enter a valid email address." })),
  password: z
    .string()
    .min(12, { error: "Use a password between 12 and 200 characters." })
    .max(MAX_PASSWORD_LENGTH, { error: "Use a password between 12 and 200 characters." }),
});

export const changePasswordSchema = z.strictObject({
  currentPassword: z.string().min(1, { error: "Please enter your current password." }).max(MAX_PASSWORD_LENGTH),
  newPassword: z
    .string()
    .min(MIN_PASSWORD_LENGTH, { error: `Your new password must be ${MIN_PASSWORD_LENGTH}–${MAX_PASSWORD_LENGTH} characters.` })
    .max(MAX_PASSWORD_LENGTH, { error: `Your new password must be ${MIN_PASSWORD_LENGTH}–${MAX_PASSWORD_LENGTH} characters.` }),
});

// ---------- Setup and login ----------

export async function isInitialSetupAvailable(): Promise<boolean> {
  return (await db().admin.count()) === 0;
}

export async function setupInitialAdmin(input: z.infer<typeof setupSchema>): Promise<{ created: true }> {
  const email = input.email.toLowerCase();
  const name = input.name;
  const problem = passwordProblem(input.password);
  if (problem) throw new HttpError(400, problem, { password: [problem] });

  const passwordHash = await hashPassword(input.password);
  const prisma = db();
  try {
    await prisma.$transaction(
      async (tx) => {
        await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(${INITIAL_ADMIN_SETUP_LOCK_KEY})`;
        if ((await tx.admin.count()) !== 0) {
          throw new HttpError(409, "Admin account is already configured. Please log in.");
        }
        await tx.admin.create({ data: { name, email, passwordHash, role: "OWNER" } });
      },
      { maxWait: 30_000, timeout: 30_000 },
    );
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new HttpError(409, "Admin account is already configured. Please log in.");
    }
    throw error;
  }
  return { created: true };
}

export async function login(
  emailInput: string,
  password: string,
  meta: { ipAddress?: string; userAgent?: string; rememberMe?: boolean },
): Promise<{ token: string; expiresAt: Date; context: AuthContext }> {
  const key = emailInput.trim().toLowerCase();
  assertNotLocked(key);

  const prisma = db();

  // The owner account from environment variables (ADMIN_USERNAME / ADMIN_PASSWORD).
  // For this email, the environment password is the only one that works — the database password is ignored.
  const envAdmin = settings().envAdmin;
  if (envAdmin && key === envAdmin.email) {
    if (!sameText(password, envAdmin.password)) {
      recordFailure(key);
      throw new HttpError(401, "Email or password is incorrect.");
    }
    const admin = await ensureEnvOwner(envAdmin.email, envAdmin.password);
    failedAttempts.delete(key);
    return startSession(admin, meta);
  }

  const admin = await prisma.admin.findUnique({ where: { email: key } });
  // Always run a password check (even for unknown emails) so replies take the same time.
  const passwordOk = await verifyPassword(admin?.passwordHash ?? (await dummyHash()), password);

  if (!admin || !admin.isActive || !passwordOk) {
    recordFailure(key);
    throw new HttpError(401, "Email or password is incorrect.");
  }
  failedAttempts.delete(key);
  return startSession(admin, meta);
}

/** Creates the environment owner account if it doesn't exist yet, and makes sure it is active. */
async function ensureEnvOwner(email: string, password: string) {
  const prisma = db();
  const existing = await prisma.admin.findUnique({ where: { email } });
  if (!existing) {
    try {
      return await prisma.admin.create({
        data: { email, name: "Owner", passwordHash: await hashPassword(password), role: "OWNER", isActive: true },
      });
    } catch (error) {
      // Another request created it at the same moment — use that record.
      if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")) throw error;
      return prisma.admin.findUniqueOrThrow({ where: { email } });
    }
  }
  if (existing.isActive && existing.role === "OWNER") return existing;
  return prisma.admin.update({ where: { id: existing.id }, data: { isActive: true, role: "OWNER" } });
}

async function startSession(
  admin: { id: string; email: string; name: string; role: AdminRole; passwordHash: string; isActive: boolean; lastLoginAt: Date | null },
  meta: { ipAddress?: string; userAgent?: string; rememberMe?: boolean },
): Promise<{ token: string; expiresAt: Date; context: AuthContext }> {
  const prisma = db();

  const token = randomBytes(32).toString("base64url");
  const ttlHours = meta.rememberMe ? 30 * 24 : settings().sessionTtlHours;
  const expiresAt = new Date(Date.now() + ttlHours * 60 * 60 * 1000);

  const [, session] = await prisma.$transaction([
    prisma.session.deleteMany({ where: { adminId: admin.id, expiresAt: { lt: new Date() } } }),
    prisma.session.create({
      data: {
        tokenHash: hashToken(token),
        adminId: admin.id,
        expiresAt,
        ipAddress: meta.ipAddress?.slice(0, 64),
        userAgent: meta.userAgent?.slice(0, 512),
      },
    }),
    prisma.admin.update({ where: { id: admin.id }, data: { lastLoginAt: new Date() } }),
  ]);

  return { token, expiresAt, context: { sessionId: session.id, admin: toSessionAdmin(admin) } };
}

/** Looks up the session behind a cookie. Returns null if unknown, expired, or the admin is disabled. */
export async function validateToken(token: string): Promise<AuthContext | null> {
  if (!token || token.length > 200) return null;
  const prisma = db();
  const session = await prisma.session.findUnique({ where: { tokenHash: hashToken(token) }, include: { admin: true } });
  if (!session) return null;
  if (session.expiresAt <= new Date() || !session.admin.isActive) {
    await prisma.session.deleteMany({ where: { id: session.id } });
    return null;
  }
  return { sessionId: session.id, admin: toSessionAdmin(session.admin) };
}

export async function logout(sessionId: string): Promise<void> {
  await db().session.deleteMany({ where: { id: sessionId } });
}

/** Signs the admin out on every device. */
export async function logoutEverywhere(adminId: string): Promise<void> {
  await db().session.deleteMany({ where: { adminId } });
}

export async function changePassword(context: AuthContext, currentPassword: string, newPassword: string): Promise<void> {
  const envAdmin = settings().envAdmin;
  if (envAdmin && context.admin.email === envAdmin.email) {
    throw new HttpError(400, "The password for this account can't be changed here. Please contact your website administrator.");
  }
  const prisma = db();
  const admin = await prisma.admin.findUniqueOrThrow({ where: { id: context.admin.id } });
  if (!(await verifyPassword(admin.passwordHash, currentPassword))) {
    const message = "Your current password is incorrect.";
    throw new HttpError(400, message, { currentPassword: [message] });
  }
  const problem = passwordProblem(newPassword);
  if (problem) throw new HttpError(400, problem, { newPassword: [problem] });
  if (currentPassword === newPassword) {
    const message = "Choose a password different from your current one.";
    throw new HttpError(400, message, { newPassword: [message] });
  }

  await prisma.$transaction([
    prisma.admin.update({ where: { id: admin.id }, data: { passwordHash: await hashPassword(newPassword) } }),
    // Keep this login, sign out every other device.
    prisma.session.deleteMany({ where: { adminId: admin.id, NOT: { id: context.sessionId } } }),
  ]);
}

// ---------- Guards used by the routes ----------

/**
 * Checks the login cookie (and, for changes, the CSRF header). Throws 401/403 otherwise.
 * Use on every admin route; pass `roles` to restrict a route, e.g. deleting is OWNER only.
 */
export async function requireAdmin(request: Request, roles?: AdminRole[]): Promise<AuthContext> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) throw new HttpError(401, "Please log in to continue.");

  const auth = await validateToken(token);
  if (!auth) throw new HttpError(401, "Your session has expired. Please log in again.");

  if (roles?.length && !roles.includes(auth.admin.role)) {
    throw new HttpError(403, "You do not have permission to do this.");
  }

  // Blocks cross-site request forgery: every change must carry the session's CSRF token.
  // Another website can't read that token, so it can't make a logged-in admin's browser change data.
  if (request.method !== "GET" && request.method !== "HEAD") {
    const provided = request.headers.get(CSRF_HEADER);
    if (!provided || !verifyCsrfToken(auth.sessionId, provided)) {
      throw new HttpError(403, "Security check failed. Please refresh the page and try again.");
    }
  }
  return auth;
}

// ---------- CSRF and cookies ----------

/** A token tied to this login session; the admin panel sends it back with every change. */
export function csrfTokenFor(sessionId: string): string {
  return createHmac("sha256", settings().csrfSecret).update(`csrf:${sessionId}`).digest("base64url");
}

function verifyCsrfToken(sessionId: string, provided: string): boolean {
  const expected = Buffer.from(csrfTokenFor(sessionId));
  const actual = Buffer.from(provided);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function sessionCookieOptions(expiresAt?: Date) {
  return {
    httpOnly: true, // page scripts can't read it
    secure: settings().cookieSecure, // HTTPS only (production)
    sameSite: "strict" as const, // never sent from other websites
    path: "/",
    ...(expiresAt ? { expires: expiresAt } : {}),
  };
}

// ---------- Lockout after repeated wrong passwords ----------

function assertNotLocked(key: string): void {
  const entry = failedAttempts.get(key);
  if (!entry) return;
  if (Date.now() - entry.firstAt > LOCKOUT_WINDOW_MS) {
    failedAttempts.delete(key);
    return;
  }
  if (entry.count >= LOCKOUT_ATTEMPTS) {
    throw new HttpError(429, "Too many unsuccessful attempts. Please wait 15 minutes and try again.");
  }
}

function recordFailure(key: string): void {
  if (failedAttempts.size > 5000) failedAttempts.clear(); // memory safety
  const entry = failedAttempts.get(key);
  if (!entry || Date.now() - entry.firstAt > LOCKOUT_WINDOW_MS) {
    failedAttempts.set(key, { count: 1, firstAt: Date.now() });
  } else {
    entry.count += 1;
  }
}

/** Compares two texts in constant time (hashing first, so their lengths don't leak). */
function sameText(a: string, b: string): boolean {
  const left = createHash("sha256").update(a).digest();
  const right = createHash("sha256").update(b).digest();
  return timingSafeEqual(left, right);
}

/** Only a hash of the login token is stored, so a database leak can't be used to log in. */
function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function toSessionAdmin(admin: SessionAdmin): SessionAdmin {
  return { id: admin.id, email: admin.email, name: admin.name, role: admin.role };
}
