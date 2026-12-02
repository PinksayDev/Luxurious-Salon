// Creates (or resets the password of) an admin account.
//
//   cd backend
//   npm run seed:admin
//
// You are asked for the email, name and password in the terminal. The password is hidden as
// you type, is never saved anywhere in plain text, and only its Argon2 hash goes into the database.

import { PrismaPg } from '@prisma/adapter-pg';
import { existsSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { hashPassword, passwordProblem } from '../lib/server/password';
import { PrismaClient } from '../lib/generated/prisma/client';

if (existsSync('.env.local')) process.loadEnvFile('.env.local');
else if (existsSync('.env')) process.loadEnvFile('.env');

function ask(question: string, hidden = false): Promise<string> {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) {
      // Replace each typed character with nothing, so the password isn't shown on screen.
      const output = rl as unknown as { _writeToOutput: (text: string) => void; output: NodeJS.WriteStream };
      output._writeToOutput = (text: string) => {
        if (text.includes(question)) output.output.write(text);
      };
    }
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write('\n');
      resolve(answer);
    });
  });
}

async function main() {
  const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL (or DIRECT_URL) is not set in backend/.env — set up the database first.');
  }
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

  try {
    console.log('\nLuxrious Look Salon — create an admin account\n');

    const email = (await ask('Admin email: ')).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('That does not look like a valid email address.');

    const existing = await prisma.admin.findUnique({ where: { email } });
    if (existing) {
      const answer = (await ask(`An admin with ${email} already exists. Reset their password? (y/N): `)).trim().toLowerCase();
      if (answer !== 'y' && answer !== 'yes') {
        console.log('No changes made.');
        return;
      }
    }

    const name = existing ? existing.name : (await ask('Display name (e.g. Salon Owner): ')).trim() || 'Salon Owner';

    const password = await ask('Password (min 12 characters, letters and numbers): ', true);
    const problem = passwordProblem(password);
    if (problem) throw new Error(`Password not accepted: ${problem}`);
    const repeat = await ask('Repeat password: ', true);
    if (repeat !== password) throw new Error('The two passwords do not match.');

    const passwordHash = await hashPassword(password);

    if (existing) {
      await prisma.$transaction([
        prisma.admin.update({ where: { id: existing.id }, data: { passwordHash, isActive: true } }),
        prisma.session.deleteMany({ where: { adminId: existing.id } }), // sign out everywhere
      ]);
      console.log(`\n✔ Password reset for ${email}. All their existing logins were signed out.`);
    } else {
      await prisma.admin.create({ data: { email, name, passwordHash, role: 'OWNER' } });
      console.log(`\n✔ Admin account created for ${email} (role: OWNER).`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(`\n✖ ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});
