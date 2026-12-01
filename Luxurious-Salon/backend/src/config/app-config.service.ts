import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomBytes } from 'node:crypto';

export interface CloudinarySettings {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
  folder: string;
}

export interface GoogleReviewsSettings {
  apiKey: string;
  placeId: string;
  /** How long fetched reviews are reused before Google is asked again. */
  cacheMinutes: number;
}

/** Typed, validated access to every setting the backend uses. */
@Injectable()
export class AppConfig {
  private readonly logger = new Logger(AppConfig.name);

  readonly isProduction: boolean;
  readonly port: number;
  readonly databaseUrl: string | undefined;
  readonly databasePoolMax: number | undefined;
  readonly corsOrigins: string[];
  readonly csrfSecret: string;
  readonly sessionTtlHours: number;
  readonly cookieSecure: boolean;
  readonly salonTimeZone: string;
  readonly trustProxyHops: number;
  readonly cloudinary: CloudinarySettings | null;
  readonly googleReviews: GoogleReviewsSettings | null;

  constructor(config: ConfigService) {
    const get = (key: string) => (config.get<string>(key) ?? '').trim();

    this.isProduction = get('NODE_ENV') === 'production';
    this.port = Number(get('PORT')) || 3002;
    this.databaseUrl = get('DATABASE_URL') || undefined;
    this.databasePoolMax = Number(get('DATABASE_POOL_MAX')) || undefined;
    this.corsOrigins = get('CORS_ORIGINS')
      .split(',')
      .map((origin) => origin.trim().replace(/\/+$/, ''))
      .filter(Boolean);
    this.sessionTtlHours = Number(get('SESSION_TTL_HOURS')) || 8;
    this.cookieSecure = get('COOKIE_SECURE') === 'true';
    this.salonTimeZone = get('SALON_TIMEZONE') || 'Asia/Kolkata';
    this.trustProxyHops = Number(get('TRUST_PROXY_HOPS')) || 1;

    const csrfSecret = get('CSRF_SECRET');
    if (csrfSecret.length >= 32 && !csrfSecret.startsWith('replace-with')) {
      this.csrfSecret = csrfSecret;
    } else {
      // Development only (production refuses to start without one — see env.validation.ts).
      this.csrfSecret = randomBytes(48).toString('hex');
      this.logger.warn('CSRF_SECRET is not set; using a temporary random secret for this run.');
    }

    if (!this.databaseUrl) {
      this.logger.warn('DATABASE_URL is not set; requests that need the database will fail until it is.');
    }

    const cloudName = get('CLOUDINARY_CLOUD_NAME');
    const apiKey = get('CLOUDINARY_API_KEY');
    const apiSecret = get('CLOUDINARY_API_SECRET');
    this.cloudinary =
      cloudName && apiKey && apiSecret
        ? { cloudName, apiKey, apiSecret, folder: get('CLOUDINARY_FOLDER') || 'luxrious-look' }
        : null;

    // Google reviews (Places API New). Both values are needed; otherwise the website shows its fallback.
    const placesKey = get('GOOGLE_PLACES_API_KEY');
    const placeId = get('GOOGLE_PLACE_ID');
    const cacheMinutes = Number(get('GOOGLE_REVIEWS_CACHE_MINUTES'));
    this.googleReviews =
      placesKey && placeId
        ? { apiKey: placesKey, placeId, cacheMinutes: cacheMinutes >= 5 ? Math.min(cacheMinutes, 1440) : 60 }
        : null;
  }
}
