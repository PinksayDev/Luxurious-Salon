import type { OpeningHours } from "@/types/content";

const brandLead = "Luxurious";
const brandAccent = "Looks";
const phoneNumber = "+91 8149701569";
// The full address is built from two parts so the hero can show just the short area line.
const addressBuilding = "Ground floor, Rachana Beverly Hills, Shop No. 5, Tower D+E";
const addressArea = "Pancard Club Rd, Baner, Pune, Maharashtra 411045";
const addressLines = [`${addressBuilding}, ${addressArea}`] as const;
const openingDays = "Monday – Sunday";
const openingTime = "10:00 AM – 10:00 PM";

export const SALON = {
  brandLead,
  brandAccent,
  name: `${brandLead} ${brandAccent} Salon`,
  phoneDisplay: phoneNumber,
  phoneHref: `tel:${phoneNumber.replace(/\s/g, "")}`,
  whatsappHref: `https://wa.me/${phoneNumber.replace(/\D/g, "")}`,
  email: "luxuriouslookss@gmail.com",
  addressLines,
  /** Short location line for tight spaces (hero "Find us"). */
  addressArea,
  mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressLines.join(", "))}`,
  hoursSummary: `${openingDays}, ${openingTime}`,
  social: {
    instagram: "https://www.instagram.com/luxuriouslooks_salon/?hl=en",
  },
  /** Address split into parts, for search engines (structured data). Keep it identical to Google Business Profile. */
  postalAddress: {
    streetAddress: "Shop No. 5, Tower D+E, Ground floor, Rachana Beverly Hills, Pancard Club Road",
    addressLocality: "Baner, Pune",
    addressRegion: "Maharashtra",
    postalCode: "411045",
    addressCountry: "IN",
  },
  /** Opening hours for search engines: every day, 24-hour clock. */
  opens: "10:00",
  closes: "22:00",
  founder: "Ritu Vishwakarma",
  /** Used to decide what "today" is when rejecting past booking dates. */
  timeZone: "Asia/Kolkata",
} as const;

export const OPENING_HOURS: OpeningHours[] = [
  { days: openingDays, time: openingTime },
];

/** Public address of the website (for SEO links). Set NEXT_PUBLIC_SITE_URL in production. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
