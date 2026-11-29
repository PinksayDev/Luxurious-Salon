import { applyDecorators, createParamDecorator, ExecutionContext, SetMetadata, UseGuards } from '@nestjs/common';
import type { AdminRole } from '../generated/prisma/client';
import { ROLES_KEY, type AuthContext, type AuthenticatedRequest } from './auth.types';
import { CsrfGuard } from './guards/csrf.guard';
import { SessionGuard } from './guards/session.guard';

/** Protects a controller or route: admin login required, plus the CSRF token on changes. */
export const AdminAuth = () => applyDecorators(UseGuards(SessionGuard, CsrfGuard));

/** Restricts a route to certain admin roles, e.g. @Roles('OWNER') for deleting things. */
export const Roles = (...roles: AdminRole[]) => SetMetadata(ROLES_KEY, roles);

/** Gives a route handler the logged-in admin's details. */
export const CurrentAuth = createParamDecorator((_data: unknown, context: ExecutionContext): AuthContext => {
  const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
  if (!request.auth) throw new Error('CurrentAuth used on a route without @AdminAuth()');
  return request.auth;
});
