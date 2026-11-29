import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Response } from 'express';
import { Prisma } from '../../generated/prisma/client';
import type { ApiError } from './api-response';

/**
 * Turns every error into the standard { success: false, error } shape.
 * Unexpected errors are logged on the server but never shown to visitors (no stack traces,
 * no database details) — they only see a short, safe message.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Errors');

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const { statusCode, message, details } = this.describe(exception);

    if (statusCode >= 500) {
      if (exception instanceof HttpException) {
        // A deliberate, friendly 5xx (e.g. "uploads not set up yet") — one line is enough.
        this.logger.warn(`${statusCode} ${message}`);
      } else {
        // An unexpected crash — keep the full details in the server log (never sent to visitors).
        this.logger.error(exception instanceof Error ? (exception.stack ?? exception.message) : String(exception));
      }
    }

    const body: ApiError = { success: false, error: { statusCode, message, ...(details ? { details } : {}) } };
    response.status(statusCode).json(body);
  }

  private describe(exception: unknown): { statusCode: number; message: string; details?: Record<string, string[]> } {
    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const payload = exception.getResponse();
      if (typeof payload === 'string') return { statusCode, message: payload };
      const { message, details } = payload as { message?: string | string[]; details?: Record<string, string[]> };
      return {
        statusCode,
        message: Array.isArray(message) ? message.join(' ') : (message ?? exception.message),
        details,
      };
    }

    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      if (exception.code === 'P2002') return { statusCode: HttpStatus.CONFLICT, message: 'A record with these details already exists.' };
      if (exception.code === 'P2025') return { statusCode: HttpStatus.NOT_FOUND, message: 'The requested record was not found.' };
      if (exception.code === 'P2003') return { statusCode: HttpStatus.CONFLICT, message: 'This record is still linked to other records.' };
      if (exception.code === 'P2028') {
        return { statusCode: HttpStatus.SERVICE_UNAVAILABLE, message: 'The database is waking up or busy. Please try again shortly.' };
      }
    }

    if (exception instanceof Prisma.PrismaClientInitializationError || isConnectionError(exception)) {
      return { statusCode: HttpStatus.SERVICE_UNAVAILABLE, message: 'The service is temporarily unavailable. Please try again shortly.' };
    }

    return { statusCode: HttpStatus.INTERNAL_SERVER_ERROR, message: 'Something went wrong. Please try again.' };
  }
}

/** Database unreachable (e.g. not configured yet, or Neon waking up). */
function isConnectionError(exception: unknown): boolean {
  const text = exception instanceof Error ? `${exception.name} ${exception.message}` : '';
  return /ECONNREFUSED|ENOTFOUND|ETIMEDOUT|DatabaseNotReachable|Can't reach database/i.test(text);
}
