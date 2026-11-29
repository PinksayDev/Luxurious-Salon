import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { CSRF_HEADER } from '../../common/constants';
import { AuthService } from '../auth.service';
import type { AuthenticatedRequest } from '../auth.types';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Blocks cross-site request forgery: every change (POST/PATCH/DELETE) must include the
 * session's CSRF token in the X-CSRF-Token header. Another website can't read that token,
 * so it can't trick a logged-in admin's browser into making changes.
 * Runs after SessionGuard.
 */
@Injectable()
export class CsrfGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (SAFE_METHODS.has(request.method)) return true;

    const provided = request.header(CSRF_HEADER);
    if (!request.auth || !provided || !this.auth.verifyCsrfToken(request.auth.sessionId, provided)) {
      throw new ForbiddenException('Security check failed. Please refresh the page and try again.');
    }
    return true;
  }
}
