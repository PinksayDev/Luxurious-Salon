import { existsSync } from 'node:fs';
import { defineConfig } from 'prisma/config';

// Prisma 7 does not read .env files by itself, so load a settings file when it exists.
// ENV_FILE picks a different file (e.g. ENV_FILE=.env.neon to migrate the Neon database).
// Default: .env.local (your PC), then .env. On Vercel the variables come from the project settings.
const envFile = process.env.ENV_FILE ?? (existsSync('.env.local') ? '.env.local' : '.env');
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    // Migrations use Neon's DIRECT (non-pooled) connection; the running site uses DATABASE_URL.
    url: process.env.DIRECT_URL,
  },
});
