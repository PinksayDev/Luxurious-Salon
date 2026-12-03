import { passwordProblem } from "./password";

// Server settings, read from environment variables (.env.local on your PC, the project settings on Vercel).
// Validated the first time they are needed — not when the build runs — so `next build` never needs secrets.

const PLACEHOLDER_PREFIX = "replace-with";

export interface CloudinarySettings {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
  folder: string;
}

export interface GoogleReviewsSettings {
  apiKey: string;
  placeId: string;
  cacheMinutes: number;
}

export interface EnvAdmin {
  email: string;
  password: string;
}

export interface Settings {
  isProduction: boolean;
  /** Admin login taken from ADMIN_USERNAME / ADMIN_PASSWORD (null if not set). */
  envAdmin: EnvAdmin | null;
  databaseUrl: string | undefined;
  databasePoolMax: number;
  csrfSecret: string;
  sessionTtlHours: number;
  cookieSecure: boolean;
  salonTimeZone: string;
  cloudinary: CloudinarySettings | null;
  googleReviews: GoogleReviewsSettings | null;
}

let cached: Settings | null = null;

export function settings(): Settings {
  if (cached) return cached;

  const get = (key: string) => (process.env[key] ?? "").trim();
  const isProduction = process.env.NODE_ENV === "production";
  const errors: string[] = [];

  const csrfSecret = get("CSRF_SECRET");
  const csrfIsWeak = csrfSecret.length < 32 || csrfSecret.startsWith(PLACEHOLDER_PREFIX);
  if (isProduction && csrfIsWeak) errors.push("CSRF_SECRET must be a random string of at least 32 characters.");
  if (isProduction && !get("DATABASE_URL")) errors.push("DATABASE_URL is required in production.");
  if (isProduction && get("COOKIE_SECURE") !== "true") errors.push('COOKIE_SECURE must be "true" in production (the site runs on HTTPS).');

  const ttl = Number(get("SESSION_TTL_HOURS") || "8");
  if (!Number.isFinite(ttl) || ttl <= 0 || ttl > 72) errors.push("SESSION_TTL_HOURS must be a number between 1 and 72.");

  const salonTimeZone = get("SALON_TIMEZONE") || "Asia/Kolkata";
  try {
    new Intl.DateTimeFormat("en-CA", { timeZone: salonTimeZone });
  } catch {
    errors.push(`SALON_TIMEZONE "${salonTimeZone}" is not a valid time zone (example: Asia/Kolkata).`);
  }

  if (errors.length > 0) {
    throw new Error(`Invalid environment configuration:\n  - ${errors.join("\n  - ")}`);
  }

  // Cloudinary: either the three separate settings, or the single CLOUDINARY_URL that Cloudinary's
  // dashboard shows (cloudinary://API_KEY:API_SECRET@CLOUD_NAME). Separate settings win if both are set.
  const fromUrl = parseCloudinaryUrl(get("CLOUDINARY_URL"));
  const cloudName = get("CLOUDINARY_CLOUD_NAME") || fromUrl?.cloudName || "";
  const apiKey = get("CLOUDINARY_API_KEY") || fromUrl?.apiKey || "";
  const apiSecret = get("CLOUDINARY_API_SECRET") || fromUrl?.apiSecret || "";

  const placesKey = get("GOOGLE_PLACES_API_KEY");
  const placeId = get("GOOGLE_PLACE_ID");
  const cacheMinutes = Number(get("GOOGLE_REVIEWS_CACHE_MINUTES"));

  const poolMax = Number(get("DATABASE_POOL_MAX"));

  const adminEmail = get("ADMIN_USERNAME").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD ?? "";
  let envAdmin: EnvAdmin | null = null;
  if (adminEmail || adminPassword) {
    if (!adminEmail || !adminPassword) {
      console.warn("ADMIN_USERNAME and ADMIN_PASSWORD must both be set to use the environment admin login; it is ignored.");
    } else if (passwordProblem(adminPassword)) {
      console.warn(`ADMIN_PASSWORD is too weak to use (${passwordProblem(adminPassword)}); the environment admin login is ignored.`);
    } else {
      envAdmin = { email: adminEmail, password: adminPassword };
    }
  }

  cached = {
    isProduction,
    envAdmin,
    databaseUrl: get("DATABASE_URL") || undefined,
    // Serverless functions each keep their own connections, so the default is kept small.
    databasePoolMax: poolMax > 0 ? poolMax : 5,
    // Development only: a random secret per process. Production refuses to start without a real one.
    csrfSecret: csrfIsWeak ? randomDevSecret() : csrfSecret,
    sessionTtlHours: ttl,
    cookieSecure: get("COOKIE_SECURE") === "true",
    salonTimeZone,
    cloudinary: cloudName && apiKey && apiSecret ? { cloudName, apiKey, apiSecret, folder: get("CLOUDINARY_FOLDER") || "luxrious-look" } : null,
    googleReviews:
      placesKey && placeId
        ? { apiKey: placesKey, placeId, cacheMinutes: cacheMinutes >= 5 ? Math.min(cacheMinutes, 1440) : 60 }
        : null,
  };
  return cached;
}

function parseCloudinaryUrl(value: string): { cloudName: string; apiKey: string; apiSecret: string } | null {
  const match = /^cloudinary:\/\/([^:@\s]+):([^@\s]+)@([^/?#\s]+)/.exec(value);
  if (!match) return null;
  return { apiKey: decodeURIComponent(match[1]), apiSecret: decodeURIComponent(match[2]), cloudName: match[3] };
}

function randomDevSecret(): string {
  if (process.env.NODE_ENV !== "production") {
    console.warn("CSRF_SECRET is not set; using a temporary random secret for this run.");
  }
  return globalThis.crypto.randomUUID() + globalThis.crypto.randomUUID();
}
