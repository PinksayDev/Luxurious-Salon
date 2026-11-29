import type { Request } from 'express';
import type { AdminRole } from '../generated/prisma/client';

/** Metadata key used by @Roles() and read by SessionGuard. */
export const ROLES_KEY = 'roles';

/** The logged-in admin, as shared with the admin panel (never includes the password hash). */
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

/** An incoming request after SessionGuard has confirmed who is logged in. */
export interface AuthenticatedRequest extends Request {
  auth?: AuthContext;
}
