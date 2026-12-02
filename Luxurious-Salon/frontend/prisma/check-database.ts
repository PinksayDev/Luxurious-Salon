import { PrismaPg } from '@prisma/adapter-pg';
import { existsSync } from 'node:fs';
import { INITIAL_ADMIN_SETUP_LOCK_KEY } from '../lib/server/constants';
import { PrismaClient } from '../lib/generated/prisma/client';

if (existsSync('.env.local')) process.loadEnvFile('.env.local');
else if (existsSync('.env')) process.loadEnvFile('.env');

class DatabaseCheckError extends Error {}

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new DatabaseCheckError('DATABASE_URL is not set in backend/.env.');

  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  try {
    const [database] = await prisma.$queryRaw<{ databaseName: string; adminsTable: string | null }[]>`
      SELECT current_database() AS "databaseName", to_regclass('public.admins')::text AS "adminsTable"
    `;
    if (!database?.adminsTable) {
      throw new DatabaseCheckError('The public.admins table does not exist. Apply the existing Prisma migrations first.');
    }

    await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(${INITIAL_ADMIN_SETUP_LOCK_KEY})`;
    }, { maxWait: 30_000, timeout: 30_000 });
    const adminCount = await prisma.admin.count();
    console.log(`Database connection: OK (${database.databaseName})`);
    console.log('Admin table: present');
    console.log('Setup concurrency lock: available');
    console.log(`Admin accounts: ${adminCount}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  const message =
    error instanceof DatabaseCheckError
      ? error.message
      : 'Could not verify the database connection. Check the backend configuration and database availability.';
  console.error(`Database check failed: ${message}`);
  if (!(error instanceof DatabaseCheckError)) {
    console.error(`Error type: ${error instanceof Error ? error.name : 'Unknown error'}`);
  }
  process.exitCode = 1;
});
