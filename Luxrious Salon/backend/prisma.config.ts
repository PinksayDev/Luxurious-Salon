import { existsSync } from 'node:fs';
import { defineConfig } from 'prisma/config';

// Prisma 7 does not read .env files by itself, so load backend/.env when it exists
// (your PC). On Render, the variables come from the dashboard instead.
if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    // Migrations use Neon's DIRECT (non-pooled) connection.
    // The running app uses the pooled DATABASE_URL instead (set up in Phase 5).
    url: process.env.DIRECT_URL,
  },
});
