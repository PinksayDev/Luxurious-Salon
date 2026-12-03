import type { FeaturedTreatment, GalleryImage, SalonService, Testimonial } from "@/types/content";

// Built-in website content, copied from the original index.html.
// Services and gallery images move to the database in Phase 7; this file then
// becomes the fallback shown if the backend is unreachable.

const unsplash = (id: string, width: number) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

export const SERVICES: SalonService[] = [
  {
    slug: "hair-styling",
    name: "Hair Styling",
    category: "Hair",
    description: "Precision cuts, color and blowouts designed around your texture and lifestyle.",
    bookingName: "Hair styling",
    image: { src: "/images/hair-color-burgundy.webp", alt: "", width: 765, height: 1020 },
  },
  {
    slug: "hair-spa",
    name: "Hair Spa",
    category: "Restore",
    description: "A deeply nourishing wash, mask and scalp massage for softness and shine.",
    bookingName: "Hair spa",
    image: { src: unsplash("photo-1595476108010-b4d1f102b1b1", 800), alt: "", width: 800, height: 1000 },
  },
  {
    slug: "facials",
    name: "Facials",
    category: "Skin",
    description: "Personalised skincare treatments for a fresh, rested and luminous complexion.",
    bookingName: "Facial",
    image: { src: unsplash("photo-1570172619644-dfd03ed5d881", 800), alt: "", width: 800, height: 1000 },
  },
  {
    slug: "makeup",
    name: "Makeup",
    category: "Makeup",
    description: "Soft, luminous looks for weddings, events and every occasion in between.",
    bookingName: "Makeup",
    image: { src: unsplash("photo-1487412947147-5cebf100ffc2", 800), alt: "", width: 800, height: 1000 },
  },
  {
    slug: "manicure-pedicure",
    name: "Manicure & Pedicure",
    category: "Nails",
    description: "Careful shaping, cuticle care and a flawless, long-lasting finish.",
    bookingName: "Manicure & pedicure",
    image: { src: unsplash("photo-1604654894610-df63bc536371", 800), alt: "", width: 800, height: 1000 },
  },
  {
    slug: "spa-massage",
    name: "Spa & Massage",
    category: "Unwind",
    description: "Warm oils and slow, restorative massage to release tension and reset.",
    bookingName: "Spa",
    image: { src: unsplash("photo-1544161515-4ab6ce6db874", 800), alt: "", width: 800, height: 1000 },
  },
];

export const FEATURED_TREATMENTS: FeaturedTreatment[] = [
  {
    name: "The Signature Blowout",
    duration: "45 min",
    description: "Wash, treatment and a glossy, lasting blow-dry finished by hand.",
    bookingName: "Hair Styling",
    image: { src: "/images/signature-blowout.webp", alt: "Stylist giving a guest a blowout in the salon", width: 768, height: 1022 },
  },
  {
    name: "The Soft-Glow Facial",
    duration: "60 min",
    description: "Cleanse, exfoliate, mask and massage, tailored to your skin on the day.",
    bookingName: "Facials",
    image: { src: unsplash("photo-1570172619644-dfd03ed5d881", 1100), alt: "Guest relaxing during a gentle facial treatment", width: 1100, height: 1375 },
  },
  {
    name: "The Ritual Pedicure",
    duration: "50 min",
    description: "A warm floral soak, gentle exfoliation and a polished, lasting finish.",
    bookingName: "Pedicure",
    image: { src: unsplash("photo-1519415510236-718bdfcd89c8", 1100), alt: "Feet soaking in a warm floral pedicure bath", width: 1100, height: 1375 },
  },
];

export const GALLERY_IMAGES: GalleryImage[] = [
  { src: unsplash("photo-1560066984-138dadb4c035", 1200), alt: "Sunlit styling stations inside the salon", caption: "A warm welcome", width: 1200, height: 900 },
  { src: unsplash("photo-1605980625969-513c0d1f0c8d", 800), alt: "Guest relaxing with a gentle face mask treatment", caption: "Skin rituals", width: 800, height: 800 },
  { src: unsplash("photo-1580618672591-eb180b1a973f", 800), alt: "Stylist creating volume with a round brush and dryer", caption: "The finishing touch", width: 800, height: 1100 },
  { src: unsplash("photo-1601049541289-9b1b7bbbfe19", 800), alt: "Carefully chosen skincare product on a soft background", caption: "Little details", width: 800, height: 800 },
  { src: unsplash("photo-1595476108010-b4d1f102b1b1", 800), alt: "Guest enjoying a relaxing hair wash at the basin", caption: "The basin", width: 800, height: 800 },
  { src: unsplash("photo-1516975080664-ed2fc6a32937", 800), alt: "Makeup brushes arranged at a softly lit vanity", caption: "The makeup bar", width: 800, height: 800 },
  { src: unsplash("photo-1706795033849-7ca391f007c5", 1200), alt: "Candles and soft towels prepared in the spa room", caption: "Time to unwind", width: 1200, height: 600 },
];

// Genuine guest reviews only (shared with the guest's permission). While this list is empty the
// Reviews section shows a short "reviews coming soon" note instead of invented quotes.
// Example entry: { quote: "“…”", name: "Guest's first name", detail: "Service they had" }
export const TESTIMONIALS: Testimonial[] = [];

export const TIME_SLOTS = [
  "Morning (10am – 12pm)",
  "Midday (12pm – 3pm)",
  "Afternoon (3pm – 6pm)",
  "Evening (6pm – 8pm)",
] as const;

export const HERO_IMAGES = {
  main: { src: "/images/salon-reception.webp", alt: "Warm, elegant reception area at Luxurious Looks Salon", width: 768, height: 1024 },
  inset: { src: "/images/salon-lobby-guest.webp", alt: "Smiling guest seated in the bright, elegant salon lobby", width: 1086, height: 1448 },
};

// The single photograph in the About section — a real view of the salon interior.
export const ABOUT_IMAGE = {
  src: "/images/about-lounge-portrait.webp",
  alt: "A guest seated in the salon lounge beside large windows",
  width: 768,
  height: 1024,
};
export const BANNER_IMAGE = { src: unsplash("photo-1544161515-4ab6ce6db874", 2000), alt: "", width: 2000, height: 1333 };
export const CONTACT_IMAGE = {
  src: "/images/contact-salon-interior.webp",
  alt: "Salon styling stations beside arched mirrors and a large front window",
  width: 783,
  height: 587,
};
