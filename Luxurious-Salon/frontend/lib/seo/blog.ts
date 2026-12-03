import type { SiteImage } from "@/types/content";

// Beauty guides (/blog/<slug>). Each one answers a question people search for and links to the
// matching service pages. To add a post, copy one entry, change the slug and text, and add it to the top.

export interface BlogSection {
  heading: string;
  paragraphs: string[];
  list?: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  /** Meta description (about 150 characters). */
  description: string;
  /** ISO date (YYYY-MM-DD). */
  published: string;
  updated?: string;
  readMinutes: number;
  category: string;
  intro: string;
  sections: BlogSection[];
  /** Service pages this guide links to. */
  services: string[];
  image: SiteImage;
}

const unsplash = (id: string, alt: string): SiteImage => ({
  src: `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1400&q=80`,
  alt,
  width: 1400,
  height: 933,
});

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "keratin-vs-smoothening-vs-hair-botox",
    title: "Keratin vs Smoothening vs Hair Botox: Which Is Right for Your Hair?",
    description:
      "Confused between keratin, smoothening, cysteine and hair botox? A simple guide to how each works, how long it lasts and which suits your hair.",
    published: "2026-12-03",
    readMinutes: 5,
    category: "Hair",
    intro:
      "Frizz is one of the most common hair concerns we hear about at our Baner salon, especially in Pune's monsoon. Keratin, cysteine, hair botox and smoothening all promise smoother hair, but they work very differently. Here is how to choose.",
    sections: [
      {
        heading: "Keratin treatment",
        paragraphs: [
          "Keratin coats and seals the hair's outer layer, so hair becomes smoother, shinier and much less frizzy while keeping some natural movement. It washes out gradually over 3 to 5 months.",
        ],
        list: ["Best for: frizzy, wavy or rough hair", "Result: smooth and shiny, not poker-straight", "Lasts: about 3 to 5 months"],
      },
      {
        heading: "Cysteine treatment",
        paragraphs: [
          "Cysteine works in a similar way to keratin and is often chosen by people who want a gentler formula. It gives soft, frizz-free hair with a natural finish.",
        ],
      },
      {
        heading: "Hair botox",
        paragraphs: [
          "Despite the name, hair botox has nothing to do with injections. It is a deep-conditioning treatment that fills in damaged areas of the hair, adding softness, shine and body. It is ideal if your hair is damaged and dull rather than very frizzy.",
        ],
      },
      {
        heading: "Smoothening and straightening",
        paragraphs: [
          "Smoothening and straightening (rebonding) permanently change the hair's internal structure. The treated hair stays straight until it grows out, so they are the right choice only if you want sleek, straight hair every day.",
        ],
        list: ["Best for: anyone who wants straight hair", "Result: sleek and straight", "Lasts: until the hair grows out (touch-ups for new growth)"],
      },
      {
        heading: "How to choose",
        paragraphs: [
          "If you want to keep your natural movement and just lose the frizz, choose keratin or cysteine. If your hair is damaged and dull, choose hair botox or a repair treatment. If you want straight hair, choose smoothening. The easiest way to decide is a quick hair consultation — we will check your hair's condition and history before recommending anything.",
        ],
      },
    ],
    services: ["keratin-treatment-in-baner", "hair-treatments-in-baner", "hair-spa-in-baner"],
    image: { src: "/images/about-styling-stations.webp", alt: "Styling stations at Luxurious Looks Salon in Baner", width: 768, height: 1024 },
  },
  {
    slug: "pre-bridal-beauty-timeline",
    title: "Pre-Bridal Beauty Timeline: What to Book 3 Months, 1 Month and 1 Week Before",
    description:
      "A simple pre-bridal plan for skin, hair, body and nails — what to book three months, one month and one week before your wedding in Pune.",
    published: "2026-12-03",
    readMinutes: 6,
    category: "Bridal",
    intro:
      "The bridal glow everyone talks about is rarely the work of one appointment. It is the result of a simple plan that starts a few months before the wedding. Here is the timeline we recommend to brides — and grooms — at our salon in Baner.",
    sections: [
      {
        heading: "3 months before",
        paragraphs: ["Start with the treatments that need time to show their full effect."],
        list: [
          "Book a bridal makeup consultation and trial",
          "Start monthly facials or HydraFacials",
          "Decide on hair colour, and any keratin or smoothening",
          "Start a hair spa or repair treatment every 3 to 4 weeks",
        ],
      },
      {
        heading: "1 month before",
        paragraphs: ["Now the focus moves to refining and maintaining."],
        list: ["Final hair colour or gloss", "Haircut or trim for shape", "A facial suited to your skin", "First body polishing session"],
      },
      {
        heading: "1 week before",
        paragraphs: ["Avoid trying anything new this week — stick to treatments your skin already knows."],
        list: [
          "Waxing and threading (5 to 7 days before)",
          "Body polishing and de-tan (2 to 3 days before)",
          "Manicure, pedicure and nail extensions (2 to 3 days before)",
          "A gentle clean-up or HydraFacial for glow",
        ],
      },
      {
        heading: "Don't forget the groom",
        paragraphs: [
          "Grooms benefit from the same planning: a haircut 7 to 10 days before, a beard shape-up a day or two before, plus a facial, de-tan and manicure.",
        ],
      },
      {
        heading: "Make it easy",
        paragraphs: [
          "Our team can plan a pre-bridal schedule around your dates, so every appointment lands at the right time. Call or WhatsApp us with your wedding date to get started.",
        ],
      },
    ],
    services: ["bridal-makeup-in-baner", "hydrafacial-in-baner", "body-polishing-in-baner", "mens-grooming-in-baner"],
    image: unsplash("photo-1487412947147-5cebf100ffc2", "Soft, luminous bridal makeup look"),
  },
  {
    slug: "hydrafacial-vs-regular-facial",
    title: "HydraFacial vs Regular Facial: Which One Should You Book?",
    description:
      "HydraFacial or a classic facial? Learn the difference in steps, results and who each suits, so you can choose the right facial for your skin.",
    published: "2026-12-03",
    readMinutes: 4,
    category: "Skin",
    intro:
      "Both leave your skin cleaner and brighter, but a HydraFacial and a regular facial take different routes to get there. Here is a quick comparison to help you choose.",
    sections: [
      {
        heading: "What happens in a regular facial",
        paragraphs: [
          "A classic facial is a hands-on treatment: cleansing, exfoliation, steam, extractions, a mask and a relaxing face massage. Facials can be tailored to many concerns — Vitamin C for brightness, anti-pollution for city skin, anti-ageing for firmness.",
        ],
      },
      {
        heading: "What happens in a HydraFacial",
        paragraphs: [
          "A HydraFacial uses a device to cleanse, exfoliate, extract with gentle suction and infuse hydrating serums in one smooth process. It is very gentle, has no downtime and gives an instant glow.",
        ],
      },
      {
        heading: "Which should you choose?",
        paragraphs: ["Choose based on your skin and your goal:"],
        list: [
          "Blackheads, open pores or congestion: HydraFacial",
          "An instant glow before an event: HydraFacial",
          "Relaxation and massage: a regular facial",
          "A specific concern such as dullness or pigmentation: a targeted treatment facial",
        ],
      },
      {
        heading: "How often?",
        paragraphs: ["Either facial works best every 3 to 4 weeks. Many of our guests alternate between the two."],
      },
    ],
    services: ["hydrafacial-in-baner", "facial-in-baner", "bleach-detan-in-baner"],
    image: unsplash("photo-1570172619644-dfd03ed5d881", "Guest relaxing during a facial treatment"),
  },
  {
    slug: "mens-grooming-guide",
    title: "The Men's Grooming Guide: How Often to Get a Haircut, Beard Trim and Facial",
    description:
      "A practical grooming schedule for men — haircuts, beard trims, facials, de-tan and more — from our unisex salon in Baner, Pune.",
    published: "2026-12-03",
    readMinutes: 4,
    category: "Men",
    intro:
      "Looking well-groomed is mostly about timing. Here is a simple schedule our stylists recommend to the men who visit our unisex salon in Baner.",
    sections: [
      {
        heading: "Haircut: every 3 to 5 weeks",
        paragraphs: ["Short, sharp styles lose their shape fastest, so book a trim every 3 to 4 weeks. Longer styles can go 5 to 8 weeks."],
      },
      {
        heading: "Beard: every 2 to 3 weeks",
        paragraphs: [
          "A professional beard trim keeps the neckline and cheek lines clean. Beard styling or colour can be added to cover greys or define the shape.",
        ],
      },
      {
        heading: "Skin: a clean-up or facial every month",
        paragraphs: [
          "Men's skin tends to be oilier, with larger pores and razor irritation. A monthly clean-up or HydraFacial keeps it clear, and a de-tan helps after Pune's summer.",
        ],
      },
      {
        heading: "Hair and scalp: a hair spa every month",
        paragraphs: ["A hair spa or anti-dandruff treatment keeps the scalp healthy and the hair soft — and the head massage is a great way to unwind."],
      },
      {
        heading: "Hands and feet: every 4 to 6 weeks",
        paragraphs: ["A men's manicure and pedicure, without polish, keeps nails neat and heels from cracking."],
      },
    ],
    services: ["mens-grooming-in-baner", "haircut-in-baner", "facial-in-baner", "hair-spa-in-baner"],
    image: { src: "/images/salon-reception.webp", alt: "Reception area at Luxurious Looks Salon in Baner", width: 768, height: 1024 },
  },
  {
    slug: "monsoon-hair-and-skin-care-pune",
    title: "Monsoon Hair and Skin Care in Pune: 10 Tips from Our Salon",
    description:
      "Frizz, dandruff, breakouts and dull skin in Pune's monsoon? Ten simple hair and skin care tips from the team at Luxurious Looks Salon, Baner.",
    published: "2026-12-03",
    readMinutes: 5,
    category: "Seasonal Care",
    intro:
      "Pune's monsoon is beautiful, but the humidity brings frizz, an oily or itchy scalp and dull, congested skin. These are the tips we share with guests every rainy season.",
    sections: [
      {
        heading: "For your hair",
        paragraphs: ["Humidity swells the hair shaft, which causes frizz. Rainwater and sweat also make the scalp oilier."],
        list: [
          "Wash your hair after getting caught in the rain",
          "Use a lightweight, sulphate-free shampoo and conditioner",
          "Dry your scalp completely — damp roots encourage dandruff",
          "Use a leave-in serum to seal the hair against humidity",
          "Consider keratin or cysteine for long-lasting frizz control",
        ],
      },
      {
        heading: "For your skin",
        paragraphs: ["Humidity can make skin feel oily even when it is dehydrated underneath."],
        list: [
          "Switch to a gel moisturiser instead of a heavy cream",
          "Keep wearing sunscreen — UV rays pass through clouds",
          "Exfoliate gently once or twice a week",
          "Keep your feet dry and book a pedicure to avoid problems",
          "A monthly clean-up or HydraFacial keeps pores clear",
        ],
      },
      {
        heading: "When to see us",
        paragraphs: [
          "If frizz, dandruff or breakouts are getting in the way of your day, a professional treatment can reset things quickly. Our anti-dandruff treatment, hair spa and HydraFacial are monsoon favourites in Baner.",
        ],
      },
    ],
    services: ["keratin-treatment-in-baner", "hair-treatments-in-baner", "hydrafacial-in-baner", "manicure-pedicure-in-baner"],
    image: unsplash("photo-1595476108010-b4d1f102b1b1", "Guest enjoying a relaxing hair wash at the basin"),
  },
  {
    slug: "hair-colour-aftercare",
    title: "How to Make Your Hair Colour Last Longer: Aftercare Tips from Colourists",
    description:
      "Make your hair colour, highlights or balayage last longer with these aftercare tips — washing, heat, products and when to book a touch-up.",
    published: "2026-12-03",
    readMinutes: 4,
    category: "Hair",
    intro:
      "A fresh colour looks its best when it is looked after well at home. These are the tips our colourists give every guest after a global colour, highlights or balayage.",
    sections: [
      {
        heading: "The first 72 hours",
        paragraphs: ["Wait two to three days before your first wash, so the colour has time to settle."],
      },
      {
        heading: "Washing",
        list: [
          "Use a sulphate-free, colour-protect shampoo",
          "Wash with lukewarm or cool water, not hot",
          "Wash two or three times a week rather than every day",
          "Use a purple shampoo once a week if you have blonde or lightened hair",
        ],
        paragraphs: [],
      },
      {
        heading: "Heat and sun",
        paragraphs: ["Always use a heat protectant before blow-drying, ironing or tonging, and protect your hair from strong sun and swimming-pool chlorine."],
      },
      {
        heading: "Treatments and touch-ups",
        paragraphs: [
          "A colour-protect or bond-building treatment every month keeps the hair healthy and the colour vibrant. Most guests book a root touch-up every 4 to 6 weeks and a gloss or toner between highlight appointments.",
        ],
      },
    ],
    services: ["hair-colour-in-baner", "hair-highlights-balayage-in-baner", "hair-treatments-in-baner"],
    image: { src: "/images/hair-color-burgundy.webp", alt: "Rich burgundy hair colour finished at the salon", width: 765, height: 1020 },
  },
  {
    slug: "which-wax-is-best",
    title: "Regular, Rica, Bead or Cartridge Wax: Which Wax Is Best for You?",
    description:
      "Not sure which wax to choose? Compare regular, liposoluble (Rica-style), bead and cartridge wax for comfort, sensitive skin and results.",
    published: "2026-12-03",
    readMinutes: 4,
    category: "Hair Removal",
    intro:
      "Every wax removes hair, but they don't all feel the same. Here is a simple guide to the waxes we use at our salon in Baner, so you can choose the most comfortable option for your skin.",
    sections: [
      {
        heading: "Regular wax",
        paragraphs: ["A classic strip wax that works well on the arms and legs. It is quick and good value for regular waxing."],
      },
      {
        heading: "Liposoluble (Rica-style) wax",
        paragraphs: ["An oil-based wax that is applied thinly and removed with strips. It is gentler on the skin and a favourite for underarms and sensitive skin."],
      },
      {
        heading: "Bead wax",
        paragraphs: [
          "A hard wax that sets and is removed without strips. It grips the hair rather than the skin, so it is the most comfortable choice for the face, underarms and sensitive areas.",
        ],
      },
      {
        heading: "Cartridge wax",
        paragraphs: ["Wax applied from a roll-on cartridge in a thin, even layer — hygienic, quick and popular for men's chest, back and legs."],
      },
      {
        heading: "Tips for smoother results",
        list: [
          "Let hair grow to about 4 to 6 mm before waxing",
          "Exfoliate gently a day before",
          "Avoid sun, saunas and heavy creams for 24 hours afterwards",
          "Wax every 3 to 4 weeks for finer, slower regrowth",
        ],
        paragraphs: [],
      },
    ],
    services: ["waxing-in-baner", "threading-in-baner", "body-polishing-in-baner"],
    image: unsplash("photo-1706795033849-7ca391f007c5", "Candles and soft towels prepared in the treatment room"),
  },
  {
    slug: "how-to-choose-a-salon-in-baner",
    title: "How to Choose the Best Salon in Baner: A 7-Point Checklist",
    description:
      "Looking for a good salon in Baner, Pune? Use this 7-point checklist — hygiene, expertise, products, consultation and more — to choose with confidence.",
    published: "2026-12-03",
    readMinutes: 4,
    category: "Salon Guide",
    intro:
      "Baner, Balewadi and Aundh have plenty of salons. Whether you are new to the area or looking for a change, these seven points will help you find a salon you can trust with your hair and skin.",
    sections: [
      {
        heading: "The checklist",
        paragraphs: [],
        list: [
          "Hygiene: clean stations, sterilised tools and fresh towels for every guest",
          "Consultation: the stylist asks about your hair, skin and routine before starting",
          "Expertise: experienced stylists, colourists and skin therapists",
          "Professional products: reputed salon brands for colour, care and skin",
          "Complete menu: hair, skin, nails, makeup and spa in one place saves time",
          "Unisex options: one salon for the whole family",
          "Honest advice: they tell you what your hair or skin actually needs",
        ],
      },
      {
        heading: "Why guests choose Luxurious Looks",
        paragraphs: [
          "Luxurious Looks Salon on Pancard Club Road, Baner, was founded by beauty expert Ritu Vishwakarma. It is a unisex salon and spa offering hair, skin, nails, makeup, bridal and grooming services, with personalised consultations and a calm, hygienic space. Book a visit and see for yourself.",
        ],
      },
    ],
    services: ["haircut-in-baner", "facial-in-baner", "mens-grooming-in-baner", "bridal-makeup-in-baner"],
    image: { src: "/images/salon-lobby-guest.webp", alt: "Guest seated in the bright salon lobby at Luxurious Looks, Baner", width: 1086, height: 1448 },
  },
];

export function getBlogPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
