import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { SESSION_COOKIE } from '../../common/constants';
import type { AdminRole } from '../../generated/prisma/client';
import { AuthService } from '../auth.service';
import { ROLES_KEY, type AuthenticatedRequest } from '../auth.types';

/** Lets the request through only if it carries a valid admin login cookie (and the right role). */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly auth: AuthService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token: unknown = request.cookies?.[SESSION_COOKIE];
    if (typeof token !== 'string' || !token) {
      throw new UnauthorizedException('Please log in to continue.');
    }

    const auth = await this.auth.validateToken(token);
    if (!auth) throw new UnauthorizedException('Your session has expired. Please log in again.');

    const roles = this.reflector.getAllAndOverride<AdminRole[] | undefined>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (roles?.length && !roles.includes(auth.admin.role)) {
      throw new ForbiddenException('You do not have permission to do this.');
    }

    request.auth = auth;
    return true;
  }
}
