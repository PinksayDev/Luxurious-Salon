// Adds the website's starting content: the 6 services and 7 gallery photos that the original
// site shows. Safe to run more than once — each table is only filled if it is completely empty,
// so nothing you've added or edited in the admin panel is ever overwritten.
//
//   cd backend
//   npm run seed
//
// No appointments, customers or admin accounts are created here (no fake bookings).
// Create your admin account separately with: npm run seed:admin

import { PrismaPg } from '@prisma/adapter-pg';
import { existsSync } from 'node:fs';
import { PrismaClient } from '../lib/generated/prisma/client';

if (existsSync('.env.local')) process.loadEnvFile('.env.local');
else if (existsSync('.env')) process.loadEnvFile('.env');

const unsplash = (id: string, width: number) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

// Same text and photos as frontend/lib/content.ts. Prices are left empty — set them in the admin panel.
const SERVICES = [
  { slug: 'hair-styling', name: 'Hair Styling', category: 'Hair', description: 'Precision cuts, color and blowouts designed around your texture and lifestyle.', photo: 'photo-1560869713-7d0a29430803' },
  { slug: 'hair-spa', name: 'Hair Spa', category: 'Restore', description: 'A deeply nourishing wash, mask and scalp massage for softness and shine.', photo: 'photo-1595476108010-b4d1f102b1b1' },
  { slug: 'facials', name: 'Facials', category: 'Skin', description: 'Personalised skincare treatments for a fresh, rested and luminous complexion.', photo: 'photo-1570172619644-dfd03ed5d881' },
  { slug: 'makeup', name: 'Makeup', category: 'Makeup', description: 'Soft, luminous looks for weddings, events and every occasion in between.', photo: 'photo-1487412947147-5cebf100ffc2' },
  { slug: 'manicure-pedicure', name: 'Manicure & Pedicure', category: 'Nails', description: 'Careful shaping, cuticle care and a flawless, long-lasting finish.', photo: 'photo-1604654894610-df63bc536371' },
  { slug: 'spa-massage', name: 'Spa & Massage', category: 'Unwind', description: 'Warm oils and slow, restorative massage to release tension and reset.', photo: 'photo-1544161515-4ab6ce6db874' },
];

const GALLERY = [
  { photo: 'photo-1560066984-138dadb4c035', w: 1200, width: 1200, height: 900, title: 'A warm welcome', altText: 'Sunlit styling stations inside the salon' },
  { photo: 'photo-1605980625969-513c0d1f0c8d', w: 800, width: 800, height: 800, title: 'Skin rituals', altText: 'Guest relaxing with a gentle face mask treatment' },
  { photo: 'photo-1580618672591-eb180b1a973f', w: 800, width: 800, height: 1100, title: 'The finishing touch', altText: 'Stylist creating volume with a round brush and dryer' },
  { photo: 'photo-1601049541289-9b1b7bbbfe19', w: 800, width: 800, height: 800, title: 'Little details', altText: 'Carefully chosen skincare product on a soft background' },
  { photo: 'photo-1595476108010-b4d1f102b1b1', w: 800, width: 800, height: 800, title: 'The basin', altText: 'Guest enjoying a relaxing hair wash at the basin' },
  { photo: 'photo-1516975080664-ed2fc6a32937', w: 800, width: 800, height: 800, title: 'The makeup bar', altText: 'Makeup brushes arranged at a softly lit vanity' },
  { photo: 'photo-1706795033849-7ca391f007c5', w: 1200, width: 1200, height: 600, title: 'Time to unwind', altText: 'Candles and soft towels prepared in the spa room' },
];

async function main() {
  const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL (or DIRECT_URL) is not set in backend/.env.');
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

  try {
    if ((await prisma.service.count()) === 0) {
      await prisma.service.createMany({
        data: SERVICES.map((s, index) => ({
          slug: s.slug,
          name: s.name,
          category: s.category,
          description: s.description,
          imageUrl: unsplash(s.photo, 800),
          isActive: true,
          sortOrder: index,
        })),
      });
      console.log(`✔ Added ${SERVICES.length} services.`);
    } else {
      console.log('• Services already exist — left unchanged.');
    }

    if ((await prisma.galleryImage.count()) === 0) {
      await prisma.galleryImage.createMany({
        data: GALLERY.map((g, index) => ({
          title: g.title,
          altText: g.altText,
          imageUrl: unsplash(g.photo, g.w),
          width: g.width,
          height: g.height,
          isVisible: true,
          sortOrder: index,
        })),
      });
      console.log(`✔ Added ${GALLERY.length} gallery photos.`);
    } else {
      console.log('• Gallery photos already exist — left unchanged.');
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(`✖ ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});
