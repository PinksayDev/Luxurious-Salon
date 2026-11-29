// Checks the environment variables when the server starts, so a missing or unsafe
// setting stops the server immediately with a clear message instead of failing later.

const PLACEHOLDER_PREFIX = 'replace-with';

export function validateEnv(raw: Record<string, unknown>): Record<string, unknown> {
  const get = (key: string) => (typeof raw[key] === 'string' ? (raw[key] as string).trim() : '');
  const isProduction = get('NODE_ENV') === 'production';
  const errors: string[] = [];

  const csrfSecret = get('CSRF_SECRET');
  const csrfIsWeak = csrfSecret.length < 32 || csrfSecret.startsWith(PLACEHOLDER_PREFIX);
  if (isProduction && csrfIsWeak) {
    errors.push('CSRF_SECRET must be a random string of at least 32 characters.');
  }

  if (isProduction && !get('DATABASE_URL')) errors.push('DATABASE_URL is required in production.');
  if (isProduction && !get('CORS_ORIGINS')) errors.push('CORS_ORIGINS is required in production.');
  if (isProduction && get('COOKIE_SECURE') !== 'true') {
    errors.push('COOKIE_SECURE must be "true" in production (the site runs on HTTPS).');
  }

  const ttl = Number(get('SESSION_TTL_HOURS') || '8');
  if (!Number.isFinite(ttl) || ttl <= 0 || ttl > 72) {
    errors.push('SESSION_TTL_HOURS must be a number between 1 and 72.');
  }

  const timeZone = get('SALON_TIMEZONE') || 'Asia/Kolkata';
  try {
    new Intl.DateTimeFormat('en-CA', { timeZone });
  } catch {
    errors.push(`SALON_TIMEZONE "${timeZone}" is not a valid time zone (example: Asia/Kolkata).`);
  }

  const hops = get('TRUST_PROXY_HOPS');
  if (hops && !/^\d$/.test(hops)) errors.push('TRUST_PROXY_HOPS must be a single digit (e.g. 1 or 2).');

  if (errors.length > 0) {
    throw new Error(`Invalid environment configuration:\n  - ${errors.join('\n  - ')}`);
  }
  return raw;
}
