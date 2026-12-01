import { Body, Controller, Get, HttpCode, Patch, Post, Req, Res } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { SESSION_COOKIE } from '../common/constants';
import { AuthService } from './auth.service';
import type { AuthContext } from './auth.types';
import { AdminAuth, CurrentAuth } from './decorators';
import { ChangePasswordDto } from './dto/change-password.dto';
import { LoginDto } from './dto/login.dto';
import { SetupAdminDto } from './dto/setup-admin.dto';

/** Admin login, logout and account settings — /api/auth/... */
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  /** GET /api/auth/setup-status — reports whether the one-time setup is still available. */
  @Get('setup-status')
  @Throttle({ default: { limit: 30, ttl: 60 * 1000 } })
  setupStatus() {
    return this.auth.isInitialSetupAvailable().then((available) => ({ available }));
  }

  /** POST /api/auth/setup — creates the first and only public administrator. */
  @Post('setup')
  @Throttle({ default: { limit: 5, ttl: 15 * 60 * 1000 } })
  setup(@Body() body: SetupAdminDto) {
    return this.auth.setupInitialAdmin(body);
  }

  /** POST /api/auth/login — sets the secure login cookie. Max 10 attempts per 15 minutes per IP. */
  @Post('login')
  @HttpCode(200)
  @Throttle({ default: { limit: 10, ttl: 15 * 60 * 1000 } })
  async login(@Body() body: LoginDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const { token, expiresAt, context } = await this.auth.login(body.email, body.password, {
      ipAddress: request.ip,
      userAgent: request.get('user-agent'),
      rememberMe: body.rememberMe,
    });
    response.cookie(SESSION_COOKIE, token, this.auth.cookieOptions(expiresAt));
    return { admin: context.admin, csrfToken: this.auth.csrfTokenFor(context.sessionId) };
  }

  /** GET /api/auth/me — who is logged in (the admin panel calls this on every page load). */
  @Get('me')
  @AdminAuth()
  me(@CurrentAuth() auth: AuthContext) {
    return { admin: auth.admin, csrfToken: this.auth.csrfTokenFor(auth.sessionId) };
  }

  /** POST /api/auth/logout — ends this login. */
  @Post('logout')
  @HttpCode(200)
  @AdminAuth()
  async logout(@CurrentAuth() auth: AuthContext, @Res({ passthrough: true }) response: Response) {
    await this.auth.logout(auth.sessionId);
    response.clearCookie(SESSION_COOKIE, this.auth.cookieOptions());
    return { loggedOut: true };
  }

  /** POST /api/auth/logout-all — ends every login for this admin, on all devices. */
  @Post('logout-all')
  @HttpCode(200)
  @AdminAuth()
  async logoutAll(@CurrentAuth() auth: AuthContext, @Res({ passthrough: true }) response: Response) {
    await this.auth.logoutEverywhere(auth.admin.id);
    response.clearCookie(SESSION_COOKIE, this.auth.cookieOptions());
    return { loggedOut: true };
  }

  /** PATCH /api/auth/password — change password (signs out other devices). */
  @Patch('password')
  @AdminAuth()
  @Throttle({ default: { limit: 5, ttl: 15 * 60 * 1000 } })
  async changePassword(@CurrentAuth() auth: AuthContext, @Body() body: ChangePasswordDto) {
    await this.auth.changePassword(auth, body.currentPassword, body.newPassword);
    return { passwordChanged: true };
  }
}
