import { SALON, SITE_URL } from "@/lib/salon";
import type { Faq, SeoService } from "@/lib/seo/services";
import { SEO_SERVICES } from "@/lib/seo/services";
import type { BlogPost } from "@/lib/seo/blog";

// Shared search-engine content: nearby areas, general FAQs, offers, and the structured data (JSON-LD)
// that tells Google this is a unisex beauty salon and spa in Baner, Pune.

/** Neighbourhoods near the salon (shown on /areas-we-serve and in the structured data). */
export const AREAS_SERVED = [
  { name: "Baner", note: "Our salon is on Pancard Club Road, in the heart of Baner." },
  { name: "Balewadi", note: "Including Balewadi High Street and the Balewadi Phata area." },
  { name: "Pancard Club Road", note: "We are at Rachana Beverly Hills, Pancard Club Road." },
  { name: "Baner–Pashan Link Road", note: "An easy drive across to Baner." },
  { name: "Pashan", note: "Including Sus Road and NCL Colony." },
  { name: "Aundh", note: "Via Baner Road or ITI Road." },
  { name: "Sus", note: "Just across the highway from Baner." },
  { name: "Mahalunge", note: "Including the Mahalunge–Balewadi area." },
  { name: "Bavdhan", note: "Via the Mumbai–Bangalore highway service road." },
  { name: "Sutarwadi", note: "Next to Pashan and Baner." },
  { name: "Wakad", note: "Via the Mumbai–Bangalore highway." },
  { name: "Hinjewadi", note: "A convenient stop after work for IT professionals." },
  { name: "Pimple Nilakh", note: "Across the river from Baner." },
] as const;

/** General questions about the salon (shown on /faq and the home page). */
export const GENERAL_FAQS: Faq[] = [
  {
    q: "Is Luxurious Looks a unisex salon?",
    a: "Yes. Luxurious Looks Salon & Spa in Baner, Pune is a unisex salon. Women and men can book haircuts, colour, hair treatments, facials, waxing, nails, makeup, grooming and spa services.",
  },
  {
    q: "Where is Luxurious Looks Salon located?",
    a: `We are at ${SALON.addressLines[0]} — on Pancard Club Road in Baner, close to Balewadi, Pashan, Aundh and Sus.`,
  },
  {
    q: "What are your opening hours?",
    a: `We are open ${SALON.hoursSummary}. We recommend booking ahead for evenings, weekends and the wedding season.`,
  },
  {
    q: "How do I book an appointment?",
    a: `Book online using the form on our website, call us on ${SALON.phoneDisplay}, or message us on WhatsApp. We will confirm your appointment by phone or message.`,
  },
  {
    q: "Do you accept walk-ins?",
    a: "Walk-ins are welcome when a stylist is free, but booking ahead guarantees your preferred time and stylist.",
  },
  {
    q: "Which products do you use?",
    a: "We use professional salon brands, including L'Oréal Professionnel ranges such as Inoa colour, Absolut Repair, Inforcer, Powermix and Smartbond for hair.",
  },
  {
    q: "Do you offer bridal and groom packages?",
    a: "Yes. We offer bridal makeup, pre-bridal skin, hair and body care, and grooming packages for grooms. Contact us with your wedding date to plan a schedule.",
  },
  {
    q: "Do you have memberships or packages?",
    a: "Yes. We offer prepaid service packages and a family membership with extra value on services. See our Offers page or ask at the salon for current details.",
  },
  {
    q: "How do you maintain hygiene?",
    a: "Tools are cleaned and sterilised between guests, towels are fresh for every appointment, and single-use items such as wax applicators and files are never reused.",
  },
];

/** Current offers and packages (shown on /offers). Check these with the salon before changing them. */
export const OFFERS = {
  comboTitle: "Buy one, get the other complimentary",
  combos: [
    "HydraFacial + Advanced Pedicure",
    "Hair Spa + Haircut",
    "Global Hair Colour + Hair Spa",
    "Nail Extensions + Nail Art",
    "Gel Nail Paint + Dry Manicure",
    "Vitamin C Facial + Manicure",
  ],
  loyalty: "Book 4 full-price services and enjoy 60% off on your 5th visit.",
  packages: [
    { name: "Bronze", price: "₹5,000", worth: "₹6,250", benefit: "25%", validity: "3 months", text: "Expert style and care bundle, perfect for regular maintenance." },
    { name: "Silver", price: "₹11,000", worth: "₹14,300", benefit: "30%", validity: "6 months", text: "Signature treatments and multiple style sessions at a bundled value." },
    { name: "Gold", price: "₹21,000", worth: "₹28,350", benefit: "35%", validity: "10 months", text: "Comprehensive care, senior stylist services and premium spa treatments." },
    { name: "Platinum", price: "₹42,000", worth: "₹58,800", benefit: "40%", validity: "12 months", text: "Master-level skill, high-end styling and total transformation." },
    { name: "Diamond Prestige", price: "₹75,000", worth: "₹1,08,750", benefit: "45%", validity: "18 months", text: "All-inclusive luxury and long-term hair goals." },
    { name: "Ruby Legacy", price: "₹1,00,000", worth: "₹1,50,000", benefit: "50%", validity: "18 months", text: "Dedicated hair and scalp treatment plans for lasting strength and shine." },
  ],
  membership: {
    price: "₹1,000",
    validity: "12 months",
    text: "20% off all non-membership services and priority booking at peak times. A family of three can share it.",
  },
};

// ------------------------------------------------------------------ Structured data (JSON-LD)

export const SALON_ID = `${SITE_URL}/#salon`;
const WEBSITE_ID = `${SITE_URL}/#website`;

/** The salon itself: a unisex beauty salon and day spa in Baner, Pune. Added to every page. */
export function salonJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["BeautySalon", "DaySpa", "HairSalon", "NailSalon"],
        "@id": SALON_ID,
        name: SALON.name,
        alternateName: ["Luxurious Looks Salon & Spa", "Luxurious Looks Unisex Salon Baner"],
        description:
          "Unisex beauty salon and spa in Baner, Pune offering haircuts, hair colour, keratin, hair spa, facials, HydraFacial, waxing, threading, nails, bridal makeup, men's grooming and spa treatments.",
        url: `${SITE_URL}/`,
        telephone: SALON.phoneDisplay.replace(/\s/g, ""),
        email: SALON.email,
        image: [`${SITE_URL}/images/salon-reception.webp`, `${SITE_URL}/images/about-styling-stations.webp`, `${SITE_URL}/images/contact-salon-interior.webp`],
        logo: `${SITE_URL}/icons/icon-512.png`,
        priceRange: "₹₹",
        currenciesAccepted: "INR",
        address: { "@type": "PostalAddress", ...SALON.postalAddress },
        hasMap: SALON.mapsUrl,
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
            opens: SALON.opens,
            closes: SALON.closes,
          },
        ],
        founder: { "@type": "Person", name: SALON.founder },
        areaServed: [
          ...AREAS_SERVED.map((area) => ({ "@type": "Place", name: `${area.name}, Pune` })),
          { "@type": "City", name: "Pune" },
        ],
        sameAs: [SALON.social.instagram],
        knowsAbout: ["Haircut", "Hair colour", "Balayage", "Keratin treatment", "Hair spa", "Facial", "HydraFacial", "Waxing", "Threading", "Nail extensions", "Manicure", "Pedicure", "Bridal makeup", "Men's grooming", "Spa"],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Salon and spa services",
          itemListElement: SEO_SERVICES.map((service) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: service.name, url: `${SITE_URL}/services/${service.slug}` },
          })),
        },
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: `${SITE_URL}/`,
        name: SALON.name,
        inLanguage: "en-IN",
        publisher: { "@id": SALON_ID },
      },
    ],
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

export function faqJsonLd(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };
}

export function serviceJsonLd(service: SeoService) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE_URL}/services/${service.slug}#service`,
    name: service.name,
    serviceType: service.name,
    description: service.description,
    url: `${SITE_URL}/services/${service.slug}`,
    image: service.image.src.startsWith("http") ? service.image.src : `${SITE_URL}${service.image.src}`,
    provider: { "@id": SALON_ID },
    areaServed: AREAS_SERVED.map((area) => ({ "@type": "Place", name: `${area.name}, Pune` })),
    audience: { "@type": "PeopleAudience", audienceType: service.audience },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: service.name,
      itemListElement: service.menu.map((item) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: item } })),
    },
  };
}

export function blogPostJsonLd(post: BlogPost) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.published,
    dateModified: post.updated ?? post.published,
    image: post.image.src.startsWith("http") ? post.image.src : `${SITE_URL}${post.image.src}`,
    mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
    inLanguage: "en-IN",
    author: { "@type": "Organization", name: SALON.name, url: `${SITE_URL}/` },
    publisher: { "@id": SALON_ID },
  };
}
