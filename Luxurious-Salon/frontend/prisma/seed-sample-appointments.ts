// Adds a few FAKE customers and appointments so the admin panel has something to show
// while developing. For local testing only — do not run against the live Neon database.
//
//   cd backend
//   npm run seed:samples
//
// Only runs when there are no appointments yet, so it never adds duplicates or touches real bookings.

import { PrismaPg } from '@prisma/adapter-pg';
import { existsSync } from 'node:fs';
import { PrismaClient, AppointmentStatus } from '../lib/generated/prisma/client';

if (existsSync('.env.local')) process.loadEnvFile('.env.local');
else if (existsSync('.env')) process.loadEnvFile('.env');

const SAMPLE_GUESTS = [
  { name: 'Sample Guest Asha', phone: '+919000000001', email: 'sample.asha@example.com' },
  { name: 'Sample Guest Meera', phone: '+919000000002', email: 'sample.meera@example.com' },
  { name: 'Sample Guest Riya', phone: '+919000000003', email: null },
  { name: 'Sample Guest Kavya', phone: '+919000000004', email: 'sample.kavya@example.com' },
  { name: 'Sample Guest Neha', phone: '+919000000005', email: null },
];

// dayOffset: days from today. Mix of past, today, and upcoming dates.
const SAMPLE_BOOKINGS: Array<{
  guest: number;
  serviceSlug: string;
  dayOffset: number;
  time: string;
  status: AppointmentStatus;
  notes?: string;
  adminNote?: string;
}> = [
  { guest: 0, serviceSlug: 'hair-styling', dayOffset: 1, time: 'Morning (10am – 12pm)', status: AppointmentStatus.PENDING, notes: 'Looking for a light trim and blowout.' },
  { guest: 1, serviceSlug: 'facials', dayOffset: 2, time: 'Afternoon (3pm – 6pm)', status: AppointmentStatus.CONFIRMED, adminNote: 'Sensitive skin — use the gentle range.' },
  { guest: 2, serviceSlug: 'makeup', dayOffset: 5, time: 'Evening (6pm – 8pm)', status: AppointmentStatus.CONFIRMED, notes: 'Engagement function, soft look.' },
  { guest: 3, serviceSlug: 'manicure-pedicure', dayOffset: 0, time: 'Midday (12pm – 3pm)', status: AppointmentStatus.CONFIRMED },
  { guest: 4, serviceSlug: 'spa-massage', dayOffset: 7, time: 'Morning (10am – 12pm)', status: AppointmentStatus.PENDING },
  { guest: 0, serviceSlug: 'hair-spa', dayOffset: -3, time: 'Afternoon (3pm – 6pm)', status: AppointmentStatus.COMPLETED, adminNote: 'Guest happy with the result.' },
  { guest: 1, serviceSlug: 'hair-styling', dayOffset: -10, time: 'Midday (12pm – 3pm)', status: AppointmentStatus.CANCELLED, notes: 'Guest rescheduled.' },
  { guest: 3, serviceSlug: 'facials', dayOffset: -1, time: 'Morning (10am – 12pm)', status: AppointmentStatus.COMPLETED },
];

function dayAt(offset: number): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + offset));
}

async function main() {
  const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL (or DIRECT_URL) is not set in backend/.env.');
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

  try {
    if ((await prisma.appointment.count()) > 0) {
      console.log('• Appointments already exist — sample data not added.');
      return;
    }

    const services = await prisma.service.findMany();
    const serviceBySlug = new Map(services.map((s) => [s.slug, s]));

    const customers = [];
    for (const guest of SAMPLE_GUESTS) {
      customers.push(
        await prisma.customer.upsert({
          where: { phone: guest.phone },
          update: {},
          create: guest,
        }),
      );
    }

    for (const b of SAMPLE_BOOKINGS) {
      const service = serviceBySlug.get(b.serviceSlug);
      await prisma.appointment.create({
        data: {
          customerId: customers[b.guest].id,
          serviceId: service?.id ?? null,
          serviceName: service?.name ?? b.serviceSlug,
          preferredDate: dayAt(b.dayOffset),
          preferredTime: b.time,
          status: b.status,
          notes: b.notes ?? null,
          adminNote: b.adminNote ?? null,
          statusChangedAt: b.status === AppointmentStatus.PENDING ? null : new Date(),
        },
      });
    }

    console.log(`✔ Added ${SAMPLE_GUESTS.length} sample customers and ${SAMPLE_BOOKINGS.length} sample appointments.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error('Sample data failed:', error instanceof Error ? error.message : error);
  process.exit(1);
});
