import type { SiteImage } from "@/types/content";

// One search-friendly page per service the salon offers (/services/<slug>).
// The lists under "menu" come from the salon's own service menu. Edit the text here to change the pages.

export type ServiceGroup = "Hair" | "Skin" | "Hair Removal" | "Nails" | "Makeup" | "Men's Grooming" | "Spa & Body";

export interface Faq {
  q: string;
  a: string;
}

export interface SeoService {
  slug: string;
  /** Name shown on cards and in links, e.g. "Keratin & Smoothening". */
  name: string;
  group: ServiceGroup;
  /** Who the service is for — the salon is unisex. */
  audience: "Women & Men" | "Women" | "Men";
  /** Name pre-selected in the booking form (must match a service in the admin panel, any capitalisation). */
  bookingName: string;
  /** <title> — the main search phrase first, the area next. */
  title: string;
  /** Meta description shown under the title in Google (about 150 characters). */
  description: string;
  h1: string;
  /** One-line summary shown on cards and at the top of the page. */
  summary: string;
  intro: string[];
  /** Treatments included in this service, from the salon menu. */
  menu: string[];
  goodFor: string[];
  steps: string[];
  faqs: Faq[];
  /** Slugs of related services, linked at the bottom of the page. */
  related: string[];
  image: SiteImage;
}

const unsplash = (id: string, alt: string): SiteImage => ({
  src: `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1000&q=80`,
  alt,
  width: 1000,
  height: 1250,
});

const IMG = {
  blowout: { src: "/images/signature-blowout.webp", alt: "Stylist giving a guest a glossy blow-dry at Luxurious Looks Salon, Baner", width: 768, height: 1022 },
  colour: { src: "/images/hair-color-burgundy.webp", alt: "Rich burgundy hair colour finished at Luxurious Looks Salon, Baner", width: 765, height: 1020 },
  stations: { src: "/images/about-styling-stations.webp", alt: "Styling stations inside Luxurious Looks Salon on Pancard Club Road, Baner", width: 768, height: 1024 },
  wash: unsplash("photo-1595476108010-b4d1f102b1b1", "Guest relaxing during a hair wash and scalp massage"),
  facial: unsplash("photo-1570172619644-dfd03ed5d881", "Guest relaxing during a facial treatment"),
  skincare: unsplash("photo-1601049541289-9b1b7bbbfe19", "Professional skincare product used in salon treatments"),
  makeup: unsplash("photo-1487412947147-5cebf100ffc2", "Soft, luminous makeup look"),
  brushes: unsplash("photo-1516975080664-ed2fc6a32937", "Makeup brushes arranged at a softly lit vanity"),
  nails: unsplash("photo-1604654894610-df63bc536371", "Freshly polished, neatly shaped nails"),
  pedicure: unsplash("photo-1519415510236-718bdfcd89c8", "Feet soaking in a warm floral pedicure bath"),
  spa: unsplash("photo-1544161515-4ab6ce6db874", "Relaxing spa massage with warm oils"),
  candles: unsplash("photo-1706795033849-7ca391f007c5", "Candles and soft towels prepared in the spa room"),
  dryer: unsplash("photo-1580618672591-eb180b1a973f", "Stylist creating volume with a round brush and dryer"),
} satisfies Record<string, SiteImage>;

export const SEO_SERVICES: SeoService[] = [
  // ---------------------------------------------------------------- Hair
  {
    slug: "haircut-in-baner",
    name: "Haircut & Styling",
    group: "Hair",
    audience: "Women & Men",
    bookingName: "Hair Styling",
    title: "Haircut in Baner, Pune | Men's & Women's Haircut and Styling",
    description:
      "Precision haircuts for women and men in Baner, Pune — by stylists, senior stylists and art directors. Blow-dry, ironing, tonging and updos. Book today.",
    h1: "Haircut & Hair Styling in Baner, Pune",
    summary: "Precision cuts, blow-dries and styling for women and men, by stylists matched to your hair.",
    intro: [
      "A good haircut starts with a conversation. At Luxurious Looks Salon on Pancard Club Road, Baner, every cut begins with a consultation about your hair texture, face shape, lifestyle and how much time you want to spend styling at home.",
      "Choose a cut with a stylist, a senior stylist or an art director. Women's cuts include layers, bobs, fringes and out-cuts or flip-outs; men's cuts range from classic short back and sides to longer textured styles, finished with a wash and styling.",
    ],
    menu: [
      "Women's haircut — stylist, senior stylist or art director",
      "Men's haircut — stylist, senior stylist or art director",
      "Fringe cut and out-cuts / flip-outs",
      "Hair wash and blow-dry, blow-dry straight",
      "Ironing, tonging and long-hair tonging",
      "Hair updo and advanced updo for events",
      "Men's hair styling",
    ],
    goodFor: ["A fresh new look or a regular trim", "Event, party and wedding-guest styling", "Growing out a style without losing shape", "Men who want a sharp, low-maintenance cut"],
    steps: [
      "Consultation on your hair, face shape and routine",
      "Relaxing wash with professional shampoo and conditioner",
      "Precision cut by your chosen stylist level",
      "Blow-dry and finishing, with tips for styling at home",
    ],
    faqs: [
      { q: "Do you cut both men's and women's hair?", a: "Yes. Luxurious Looks is a unisex salon in Baner, so women and men can book haircuts, styling and grooming at the same place." },
      { q: "What is the difference between a stylist, senior stylist and art director?", a: "They are experience levels. Art directors have the most experience and are ideal for big changes or complex cuts; stylists are perfect for regular trims and maintenance." },
      { q: "Can I book a blow-dry or updo without a haircut?", a: "Yes. Blow-dries, ironing, tonging and updos can be booked on their own — ideal before a party, function or wedding." },
    ],
    related: ["hair-colour-in-baner", "hair-spa-in-baner", "mens-grooming-in-baner"],
    image: IMG.blowout,
  },
  {
    slug: "hair-colour-in-baner",
    name: "Hair Colour",
    group: "Hair",
    audience: "Women & Men",
    bookingName: "Hair Styling",
    title: "Hair Colour in Baner, Pune | Global Colour & Root Touch-Up",
    description:
      "Global hair colour, root touch-ups and ammonia-free L'Oréal Inoa colour for women and men in Baner, Pune. Beard and moustache colour too. Book now.",
    h1: "Hair Colour in Baner, Pune",
    summary: "Global colour, root touch-ups and ammonia-free Inoa colour, with shades chosen for your skin tone.",
    intro: [
      "Whether you want to cover greys, refresh your natural shade or go for something bolder, our colourists choose a shade that flatters your skin tone and suits your hair's condition.",
      "We offer global colour for every hair length, root touch-ups, and ammonia-free L'Oréal Professionnel Inoa colour for a gentler, shinier result. Men can book global colour, beard colour and moustache colour.",
    ],
    menu: [
      "Global hair colour — very short to waist length",
      "Inoa ammonia-free global colour — all lengths",
      "Root touch-up and Inoa root touch-up",
      "Fancy colour deposit (fashion shades)",
      "Men's global colour and Inoa global colour",
      "Beard colour and moustache colour",
    ],
    goodFor: ["Grey coverage", "A richer, glossier version of your natural shade", "Fashion shades such as burgundy and copper", "Men who want natural-looking grey blending"],
    steps: [
      "Shade consultation and hair-condition check",
      "Patch-test advice for first-time colour",
      "Even, careful application from root to tip",
      "Colour-safe wash, conditioning and blow-dry",
    ],
    faqs: [
      { q: "What is Inoa hair colour?", a: "Inoa is L'Oréal Professionnel's ammonia-free permanent hair colour. It covers greys well and leaves hair soft and shiny, so it is a popular choice for regular colouring." },
      { q: "How often should I get a root touch-up?", a: "Most guests book a root touch-up every 4 to 6 weeks, depending on how fast their hair grows and how visible the regrowth is." },
      { q: "How do I make my hair colour last longer?", a: "Use a sulphate-free, colour-protect shampoo, wash with cool water, and use heat protection. A colour-protect treatment at the salon also helps." },
    ],
    related: ["hair-highlights-balayage-in-baner", "hair-treatments-in-baner", "haircut-in-baner"],
    image: IMG.colour,
  },
  {
    slug: "hair-highlights-balayage-in-baner",
    name: "Highlights & Balayage",
    group: "Hair",
    audience: "Women & Men",
    bookingName: "Hair Styling",
    title: "Highlights & Balayage in Baner, Pune | Hair Highlights Salon",
    description:
      "Balayage, full and partial highlights, streaks and pre-lightening in Baner, Pune. Soft, natural-looking dimension planned by expert colourists.",
    h1: "Hair Highlights & Balayage in Baner, Pune",
    summary: "Balayage, full and partial highlights and streaks for soft, natural-looking dimension.",
    intro: [
      "Highlights and balayage add light and movement to your hair without the commitment of an all-over colour. Our colourists plan placement around your haircut and the way you part and style your hair.",
      "Choose hand-painted balayage for a soft, grown-out look, full or partial foil highlights for brighter dimension, or a few streaks for a subtle change. Pre-lightening is available for lighter fashion shades.",
    ],
    menu: [
      "Balayage highlights — below shoulder and waist length",
      "Full highlights — above shoulder to waist length",
      "Partial highlights",
      "Highlights (minimum 5 foils) and highlights per streak",
      "Pre-lightening — above shoulder to waist length",
    ],
    goodFor: ["Adding dimension to dark Indian hair", "Low-maintenance, soft grow-out", "Brightening the face with face-framing pieces", "Preparing hair for pastel or fashion shades"],
    steps: [
      "Consultation with reference photos",
      "Sectioning and placement planned around your cut",
      "Lightening with bond-protecting care",
      "Toning, treatment and a finished blow-dry",
    ],
    faqs: [
      { q: "What is the difference between balayage and highlights?", a: "Balayage is hand-painted for a soft, blended effect that grows out gently. Foil highlights are more precise and brighter from the root." },
      { q: "Will highlights damage my hair?", a: "Lightening always changes the hair, but we protect it with bond-building care during the service and recommend a treatment afterwards to keep it soft and strong." },
      { q: "How long does a balayage appointment take?", a: "Usually between 2 and 4 hours, depending on your hair length, thickness and the result you want." },
    ],
    related: ["hair-colour-in-baner", "hair-treatments-in-baner", "keratin-treatment-in-baner"],
    image: IMG.dryer,
  },
  {
    slug: "keratin-treatment-in-baner",
    name: "Keratin, Smoothening & Botox",
    group: "Hair",
    audience: "Women & Men",
    bookingName: "Hair Spa",
    title: "Keratin Treatment in Baner, Pune | Smoothening, Cysteine & Hair Botox",
    description:
      "Keratin, cysteine, hair botox, smoothening and straightening in Baner, Pune. Frizz-free, shiny, manageable hair for every hair length. Book a consultation.",
    h1: "Keratin, Smoothening & Hair Botox in Baner, Pune",
    summary: "Keratin, cysteine, hair botox, smoothening and straightening for frizz-free, manageable hair.",
    intro: [
      "Pune's humidity, especially in the monsoon, makes frizz a daily battle. Keratin, cysteine and hair-botox treatments smooth the hair's surface so it dries faster, tangles less and stays shiny for months.",
      "If you want poker-straight hair, smoothening and straightening permanently change the hair's structure. If you want softer, frizz-free hair that keeps some movement, keratin, cysteine or botox is usually the better choice. We will help you choose during a consultation.",
    ],
    menu: [
      "Keratin treatment — all hair lengths",
      "Cysteine treatment",
      "Hair botox",
      "Hair smoothening",
      "Hair straightening / rebonding",
    ],
    goodFor: ["Frizzy, rough or unmanageable hair", "Cutting down daily blow-drying time", "Humid-weather and monsoon frizz", "Thick hair that is hard to style"],
    steps: [
      "Hair analysis and choice of treatment",
      "Clarifying wash to prepare the hair",
      "Section-by-section application and sealing",
      "Aftercare advice and the right home-care products",
    ],
    faqs: [
      { q: "Keratin vs smoothening — which is better?", a: "Keratin and cysteine reduce frizz and add shine while keeping natural movement, and they wash out gradually. Smoothening and straightening change the hair structure for a straighter, longer-lasting result." },
      { q: "How long does keratin last?", a: "Usually 3 to 5 months, depending on your hair type and aftercare. Sulphate-free shampoo helps it last longer." },
      { q: "Can I colour my hair after a keratin treatment?", a: "Yes, but it is best to colour first and do the keratin afterwards, or wait about two weeks after the keratin before colouring." },
    ],
    related: ["hair-spa-in-baner", "hair-treatments-in-baner", "haircut-in-baner"],
    image: IMG.stations,
  },
  {
    slug: "hair-spa-in-baner",
    name: "Hair Spa & Head Massage",
    group: "Hair",
    audience: "Women & Men",
    bookingName: "Hair Spa",
    title: "Hair Spa in Baner, Pune | Classic & Deluxe Hair Spa, Head Massage",
    description:
      "Relaxing hair spa and head massage in Baner, Pune, for women and men. Deep conditioning for dry, frizzy or dull hair and a calmer scalp. Book online.",
    h1: "Hair Spa & Head Massage in Baner, Pune",
    summary: "Deep-conditioning hair spa and relaxing head massage for softer, shinier hair and a calmer scalp.",
    intro: [
      "A hair spa is the simplest way to bring dry, dull or frizzy hair back to life. It combines a cleansing wash, a nourishing mask chosen for your hair type, steam and a slow scalp massage that is as relaxing as it is good for your hair.",
      "Choose a classic hair spa for regular care or a deluxe hair treatment for extra nourishment. A head massage with oil — on its own or with a wash — is a favourite way to unwind after a long week.",
    ],
    menu: ["Classic hair spa", "Deluxe hair treatment", "Head massage", "Head massage with wash", "Hair wash and conditioning — women and men"],
    goodFor: ["Dry, dull or frizzy hair", "Stress relief and better relaxation", "Hair exposed to heat styling or colour", "Monthly hair maintenance"],
    steps: ["Scalp and hair check", "Cleansing wash", "Nourishing mask with steam", "Scalp and shoulder massage, rinse and blow-dry"],
    faqs: [
      { q: "How often should I get a hair spa?", a: "Once every 3 to 4 weeks keeps most hair soft and manageable. Very dry or chemically treated hair can benefit from a spa every 2 weeks." },
      { q: "Is a hair spa good for men?", a: "Yes. Men book hair spas and head massages for dry scalp, dull hair and simply to relax — we welcome everyone." },
      { q: "Does a hair spa stop hair fall?", a: "A hair spa keeps the scalp clean and the hair conditioned, which reduces breakage. For ongoing hair fall, we recommend a targeted treatment and, if needed, advice from a dermatologist." },
    ],
    related: ["hair-treatments-in-baner", "keratin-treatment-in-baner", "spa-massage-in-baner"],
    image: IMG.wash,
  },
  {
    slug: "hair-treatments-in-baner",
    name: "Hair Treatments",
    group: "Hair",
    audience: "Women & Men",
    bookingName: "Hair Spa",
    title: "Hair Treatment in Baner, Pune | Protein, Anti-Dandruff & Repair",
    description:
      "Protein treatment, filler therapy, anti-dandruff and repair treatments in Baner, Pune, with L'Oréal Professionnel Absolut Repair, Inforcer, Powermix and Smartbond.",
    h1: "Professional Hair Treatments in Baner, Pune",
    summary: "Protein, repair, anti-dandruff and colour-protect treatments for damaged or weak hair.",
    intro: [
      "Damaged, weak or chemically treated hair needs more than a regular conditioner. Our premium treatments target the actual problem, whether that is breakage, dryness, dandruff or fading colour.",
      "We use professional L'Oréal Professionnel ranges such as Absolut Repair, Inforcer, Powermix and Smartbond, plus protein and filler therapies for hair that needs serious strength and shine.",
    ],
    menu: [
      "Protein treatment",
      "Filler therapy",
      "Absolut Repair treatment",
      "Inforcer anti-breakage treatment",
      "Powermix add-on and standalone treatment",
      "Smartbond treatment",
      "Anti-dandruff treatment",
      "Colour-protect treatment",
    ],
    goodFor: ["Breakage and split ends", "Hair damaged by colour, bleach or heat", "Dandruff and an itchy, flaky scalp", "Keeping colour bright for longer"],
    steps: ["Hair and scalp diagnosis", "Treatment chosen for your concern", "Application with massage or heat", "Rinse, finish and a home-care plan"],
    faqs: [
      { q: "Which hair treatment is best for damaged hair?", a: "For bleached or coloured hair, a bond-building treatment such as Smartbond or a protein treatment is usually best. For dry, brittle hair, Absolut Repair or filler therapy works well. We will recommend one after checking your hair." },
      { q: "Do you treat dandruff?", a: "Yes, our anti-dandruff treatment cleanses and calms the scalp. For a persistent scalp condition we also suggest seeing a dermatologist." },
      { q: "How many sessions will I need?", a: "Many guests see a difference after one session. For badly damaged hair, a course of 3 to 4 sessions a few weeks apart gives the best result." },
    ],
    related: ["hair-spa-in-baner", "keratin-treatment-in-baner", "hair-colour-in-baner"],
    image: IMG.dryer,
  },

  // ---------------------------------------------------------------- Skin
  {
    slug: "facial-in-baner",
    name: "Facials & Clean-Ups",
    group: "Skin",
    audience: "Women & Men",
    bookingName: "Facials",
    title: "Facial in Baner, Pune | Vitamin C, Anti-Ageing & Clean-Up",
    description:
      "Facials and clean-ups in Baner, Pune for women and men — Vitamin C, anti-pollution, anti-ageing and dermalogical facials, chosen for your skin type.",
    h1: "Facials & Clean-Ups in Baner, Pune",
    summary: "Signature, premium and treatment facials and clean-ups, tailored to your skin on the day.",
    intro: [
      "Your skin changes with the season, your stress levels and your routine, so every facial at Luxurious Looks starts with a skin check. Our therapists then choose the cleanse, exfoliation, mask and massage that your skin needs that day.",
      "Pick a quick clean-up to decongest and brighten, a signature facial for a healthy glow, or a premium treatment facial for pigmentation, dullness or early signs of ageing.",
    ],
    menu: [
      "Clean-ups",
      "Signature facials",
      "Luxury Vitamin C facial",
      "Anti-pollution facial",
      "Everlasting Youth anti-ageing facial",
      "Specialised dermalogical facial",
      "Treatment facial",
      "Eye treatment (with a facial)",
      "Face masks — repairing DNA, rejuvenating black mask, restoring collagen, anti-ageing",
    ],
    goodFor: ["Dull, tired or uneven skin", "Tanning and pollution damage", "Fine lines and early ageing", "Pre-event and pre-bridal glow"],
    steps: ["Skin analysis", "Double cleanse and exfoliation", "Extractions, mask and massage chosen for your skin", "Serum, moisturiser and sun protection"],
    faqs: [
      { q: "Which facial is best for glowing skin?", a: "The Luxury Vitamin C facial is our most popular for brightness and glow. For deep hydration and an instant glow, many guests choose a HydraFacial." },
      { q: "Do you do facials for men?", a: "Yes. Men's skin is often oilier and more prone to congestion and razor irritation — a clean-up or treatment facial works very well." },
      { q: "How often should I get a facial?", a: "Every 3 to 4 weeks, which matches your skin's natural renewal cycle." },
    ],
    related: ["hydrafacial-in-baner", "bleach-detan-in-baner", "threading-in-baner"],
    image: IMG.facial,
  },
  {
    slug: "hydrafacial-in-baner",
    name: "HydraFacial",
    group: "Skin",
    audience: "Women & Men",
    bookingName: "Facials",
    title: "HydraFacial in Baner, Pune | Deep Cleanse & Instant Glow",
    description:
      "HydraFacial in Baner, Pune — machine and manual hydra facials, plus a medicated anti-ageing option. Deep cleansing, hydration and an instant glow.",
    h1: "HydraFacial in Baner, Pune",
    summary: "Deep cleansing, gentle extraction and intense hydration for an instant, lasting glow.",
    intro: [
      "A HydraFacial cleanses, exfoliates, extracts and hydrates the skin in one sitting. It is gentle enough for most skin types and there is no downtime, which is why it is a favourite before weddings, parties and photo shoots.",
      "Choose a hydra facial with the machine for the deepest cleanse, a manual hydra facial, or the medicated anti-ageing hydra facial for fine lines and loss of firmness.",
    ],
    menu: ["HydraFacial with machine", "HydraFacial without machine", "HydraFacial with medicated anti-ageing", "Eye treatment add-on"],
    goodFor: ["Blackheads, whiteheads and open pores", "Dehydrated, dull skin", "An instant glow before an event", "Early signs of ageing"],
    steps: ["Cleanse and gentle exfoliation", "Painless vortex extraction", "Hydrating, antioxidant serums", "Protective finish"],
    faqs: [
      { q: "Is a HydraFacial painful?", a: "No. It feels like a cool, gentle suction on the skin. Most guests find it relaxing." },
      { q: "How long do HydraFacial results last?", a: "The glow is visible straight away and usually lasts 5 to 7 days. Monthly sessions give the best long-term results." },
      { q: "Can men get a HydraFacial?", a: "Absolutely. It is excellent for oily, congested skin and open pores, which are common concerns for men." },
    ],
    related: ["facial-in-baner", "bridal-makeup-in-baner", "bleach-detan-in-baner"],
    image: IMG.skincare,
  },
  {
    slug: "bleach-detan-in-baner",
    name: "Bleach, De-Tan & Masks",
    group: "Skin",
    audience: "Women & Men",
    bookingName: "Facials",
    title: "De-Tan & Bleach in Baner, Pune | Face, Hand & Foot Masks",
    description:
      "De-tan, bleach and anti-tanning masks for the face, hands and feet in Baner, Pune. Even out sun tan and brighten skin. For women and men.",
    h1: "Bleach, De-Tan & Skin Masks in Baner, Pune",
    summary: "De-tan, bleach and anti-tanning masks to even out sun tan on the face, hands and feet.",
    intro: [
      "Pune's sun leaves most of us with a tan on the face, neck, arms and feet. A de-tan or bleach evens out the skin tone quickly, and a hydrating mask afterwards keeps the skin calm and soft.",
      "We offer face and neck, arms, legs, feet, back and full-body options, plus hydrating anti-tanning masks for the hands and feet and a soothing paraffin mask.",
    ],
    menu: [
      "Face and neck bleach / de-tan",
      "Arms, legs, feet, stomach and full back or front",
      "Full-body bleach / de-tan",
      "Hydrating / anti-tanning mask for hands",
      "Hydrating / anti-tanning mask for feet",
      "Paraffin mask",
    ],
    goodFor: ["Sun tan after holidays or summer", "Uneven skin tone before an event", "Rough, dry hands and feet", "A quick brightening refresh"],
    steps: ["Skin check and patch-test advice", "Cleanse", "De-tan or bleach application", "Soothing mask and moisturiser"],
    faqs: [
      { q: "De-tan vs bleach — what is the difference?", a: "A de-tan removes tan with gentle exfoliating and brightening ingredients. A bleach lightens the colour of fine facial and body hair so it blends with your skin." },
      { q: "Is bleach safe for sensitive skin?", a: "We recommend a patch test if you have sensitive skin, and a de-tan is usually the gentler choice." },
      { q: "How long before an event should I get a de-tan?", a: "Two to three days before is ideal, so any redness settles and the skin looks even on the day." },
    ],
    related: ["facial-in-baner", "body-polishing-in-baner", "manicure-pedicure-in-baner"],
    image: IMG.facial,
  },

  // ---------------------------------------------------------------- Hair removal
  {
    slug: "waxing-in-baner",
    name: "Waxing",
    group: "Hair Removal",
    audience: "Women & Men",
    bookingName: "Spa & Massage",
    title: "Waxing in Baner, Pune | Rica, Bead & Cartridge Wax for Women & Men",
    description:
      "Hygienic waxing in Baner, Pune — regular, Rica-style liposoluble, bead and cartridge wax for women, and flavoured and cartridge wax for men. Book now.",
    h1: "Waxing in Baner, Pune — for Women & Men",
    summary: "Regular, bead and cartridge wax for women and men, done quickly, hygienically and gently.",
    intro: [
      "Waxing should be quick, clean and as comfortable as possible. Our therapists use fresh wax and single-use applicators, and choose the wax that suits the area and your skin.",
      "Women can choose regular, liposoluble (Rica-style), bead or cartridge wax. For men we offer flavoured wax and cartridge wax for the chest, back, stomach, arms and legs.",
    ],
    menu: [
      "Full arms, full legs and half legs",
      "Underarms and full face",
      "Chest, stomach and back",
      "Full body (Brazilian not included)",
      "Bead wax for the face and sensitive areas",
      "Cartridge wax — women and men",
      "Men's flavoured wax",
    ],
    goodFor: ["Smooth skin for 3 to 4 weeks", "Sensitive skin (bead and cartridge wax)", "Men's chest and back grooming", "Before holidays and events"],
    steps: ["Skin cleanse", "Wax chosen for the area", "Quick, careful removal", "Soothing after-wax lotion"],
    faqs: [
      { q: "Which wax is least painful?", a: "Bead wax and liposoluble (Rica-style) wax grip the hair rather than the skin, so most guests find them gentler, especially on the face and underarms." },
      { q: "Do you offer waxing for men?", a: "Yes. Men can book chest, back, stomach, arms, legs and full-body waxing with flavoured or cartridge wax." },
      { q: "How long should my hair be before waxing?", a: "About 4 to 6 mm — roughly 2 to 3 weeks of growth after shaving — gives the cleanest result." },
    ],
    related: ["threading-in-baner", "body-polishing-in-baner", "bleach-detan-in-baner"],
    image: IMG.candles,
  },
  {
    slug: "threading-in-baner",
    name: "Threading",
    group: "Hair Removal",
    audience: "Women & Men",
    bookingName: "Facials",
    title: "Eyebrow Threading in Baner, Pune | Upper Lip & Face Threading",
    description:
      "Eyebrow threading, upper lip, forehead, chin and full-face threading in Baner, Pune. Precise brow shaping for women and men. Walk in or book.",
    h1: "Eyebrow & Face Threading in Baner, Pune",
    summary: "Precise eyebrow shaping and face threading for clean, defined results.",
    intro: [
      "The right brow shape changes your whole face. Our therapists shape your eyebrows to suit your features, keeping them natural and balanced rather than over-thin.",
      "Threading is quick and precise and works well for sensitive skin. We also thread the upper lip, forehead, chin, sides and full face. Men are welcome for brow tidying and shaping.",
    ],
    menu: ["Eyebrow threading and shaping", "Upper lip and lower lip", "Forehead and chin", "Sides of the face", "Full-face threading", "Men's eyebrow tidy-up"],
    goodFor: ["Clean, defined eyebrows", "Sensitive skin that reacts to wax", "A quick tidy-up between appointments", "Men who want neat, natural brows"],
    steps: ["Shape consultation", "Precise threading", "Trim and tidy", "Soothing gel"],
    faqs: [
      { q: "How often should I get my eyebrows threaded?", a: "Every 2 to 3 weeks keeps the shape clean." },
      { q: "Threading or waxing for the face?", a: "Threading is more precise and gentler for many skin types, so it is the usual choice for eyebrows and small areas. Bead wax works well for the full face." },
      { q: "Do men get eyebrow threading?", a: "Yes, many of our male guests have their brows tidied for a cleaner, groomed look." },
    ],
    related: ["waxing-in-baner", "facial-in-baner", "mens-grooming-in-baner"],
    image: IMG.makeup,
  },

  // ---------------------------------------------------------------- Nails
  {
    slug: "manicure-pedicure-in-baner",
    name: "Manicure & Pedicure",
    group: "Nails",
    audience: "Women & Men",
    bookingName: "Manicure & Pedicure",
    title: "Manicure & Pedicure in Baner, Pune | Spa & Advanced Pedicure",
    description:
      "Relaxing manicures and pedicures in Baner, Pune — classic, spa and advanced pedicure, paraffin and anti-tan masks. Hygienic tools for women and men.",
    h1: "Manicure & Pedicure in Baner, Pune",
    summary: "Classic, spa and advanced manicures and pedicures with careful shaping, cuticle care and massage.",
    intro: [
      "Hands and feet work hard every day. Our manicures and pedicures combine a warm soak, careful nail shaping, cuticle care, exfoliation and a relaxing massage, finished with regular or gel polish.",
      "Upgrade to an advanced pedicure for cracked heels and rough skin, or add a paraffin or anti-tanning mask for softer, brighter hands and feet. Men's manicures and pedicures are available too.",
    ],
    menu: [
      "Classic manicure and pedicure",
      "Spa manicure and pedicure",
      "Advanced pedicure",
      "Dry manicure with gel polish",
      "Paraffin mask",
      "Hydrating / anti-tanning hand and foot masks",
    ],
    goodFor: ["Cracked heels and rough skin", "Neat, healthy-looking nails", "Tanned hands and feet", "Relaxation after a long week"],
    steps: ["Warm soak", "Shaping and cuticle care", "Exfoliation and massage", "Polish of your choice"],
    faqs: [
      { q: "How often should I get a pedicure?", a: "Every 3 to 4 weeks keeps feet soft and heels from cracking." },
      { q: "Are your tools hygienic?", a: "Yes. Tools are cleaned and sterilised between every guest, and files and buffers are fresh for each appointment." },
      { q: "Do men get manicures and pedicures?", a: "Yes, a men's manicure and pedicure — without polish — is one of the easiest ways to look well-groomed." },
    ],
    related: ["nail-extensions-in-baner", "bleach-detan-in-baner", "spa-massage-in-baner"],
    image: IMG.pedicure,
  },
  {
    slug: "nail-extensions-in-baner",
    name: "Nail Extensions & Nail Art",
    group: "Nails",
    audience: "Women",
    bookingName: "Manicure & Pedicure",
    title: "Nail Extensions & Nail Art in Baner, Pune | Gel Polish Salon",
    description:
      "Nail extensions, gel polish and custom nail art in Baner, Pune. Natural-looking or statement nails for weddings, parties and every day. Book your set.",
    h1: "Nail Extensions, Gel Polish & Nail Art in Baner, Pune",
    summary: "Nail extensions, gel polish and custom nail art, from natural to statement.",
    intro: [
      "Strong, beautiful nails without the wait. Our nail technicians create natural-looking or dramatic extensions in the length and shape you want, from almond and oval to square and coffin.",
      "Add gel polish for a chip-resistant shine that lasts for weeks, or bring a reference for custom nail art — French tips, chrome, ombré, glitter and more. Safe removals and refills are available too.",
    ],
    menu: ["Nail extensions — full set", "Gel polish", "Nail art", "Lacquers (regular polish)", "Refills", "Nail set and polish removals"],
    goodFor: ["Weddings, parties and festivals", "Short or brittle natural nails", "Long-lasting, chip-free shine", "Custom designs and trends"],
    steps: ["Nail preparation and shaping", "Extensions or gel application", "Nail art", "Cure, finish and aftercare tips"],
    faqs: [
      { q: "How long do nail extensions last?", a: "Usually 3 to 4 weeks, after which you can book a refill or a safe removal." },
      { q: "Is gel polish bad for my nails?", a: "Gel polish is safe when it is applied and removed correctly. Never peel it off — come in for a gentle removal." },
      { q: "Can I bring my own nail art design?", a: "Yes, bring a photo and our technicians will recreate it or adapt it to your nail length." },
    ],
    related: ["manicure-pedicure-in-baner", "bridal-makeup-in-baner", "makeup-artist-in-baner"],
    image: IMG.nails,
  },

  // ---------------------------------------------------------------- Makeup
  {
    slug: "makeup-artist-in-baner",
    name: "Party Makeup & Hairstyling",
    group: "Makeup",
    audience: "Women & Men",
    bookingName: "Makeup",
    title: "Makeup Artist in Baner, Pune | Party, Engagement & Event Makeup",
    description:
      "Professional makeup artist in Baner, Pune for parties, engagements, receptions, photo shoots and festivals, with hair updos and styling. Book your look.",
    h1: "Party & Event Makeup Artist in Baner, Pune",
    summary: "Soft, long-lasting makeup and hairstyling for parties, engagements, festivals and shoots.",
    intro: [
      "From a soft, natural glow to a full glam look, our makeup artists create makeup that suits your features, your outfit and the lighting of your event. We use long-wear, skin-friendly professional products so your makeup lasts through the day.",
      "Complete the look with a hair updo, advanced updo, tonging, ironing or a blow-dry. Groom and men's event grooming are available too.",
    ],
    menu: ["Party makeup", "Engagement and reception makeup", "Sangeet, mehendi and haldi looks", "Photo-shoot makeup", "Hair updo and advanced updo", "Tonging, ironing and blow-dry styling"],
    goodFor: ["Weddings as a guest or family member", "Engagements and receptions", "Festivals and parties", "Professional photo shoots"],
    steps: ["Look consultation and skin prep", "Base and complexion", "Eyes, lips and finishing", "Hairstyling and setting"],
    faqs: [
      { q: "Do you provide makeup for groups or families?", a: "Yes. Call or WhatsApp us with the number of people and the date, and we will plan the timings." },
      { q: "How early should I book party makeup?", a: "For weekends and the wedding season, book at least a week ahead so we can reserve your preferred time." },
      { q: "Can I get just a hairstyle without makeup?", a: "Yes. Updos, tonging, ironing and blow-dries can all be booked on their own." },
    ],
    related: ["bridal-makeup-in-baner", "haircut-in-baner", "hydrafacial-in-baner"],
    image: IMG.brushes,
  },
  {
    slug: "bridal-makeup-in-baner",
    name: "Bridal Makeup & Pre-Bridal",
    group: "Makeup",
    audience: "Women & Men",
    bookingName: "Makeup",
    title: "Bridal Makeup in Baner, Pune | Pre-Bridal & Groom Packages",
    description:
      "Bridal makeup, pre-bridal skin and hair care, and groom grooming in Baner, Pune. Plan your wedding look with our expert team. Book a consultation.",
    h1: "Bridal Makeup & Pre-Bridal Care in Baner, Pune",
    summary: "Bridal makeup, pre-bridal skin and hair plans, and groom grooming for your wedding day.",
    intro: [
      "Your wedding look should feel like you, only more radiant. Our team plans your bridal makeup and hair around your outfit, jewellery, skin tone and the style of the ceremony, with a long-wear finish that looks beautiful in person and in photos.",
      "Great bridal makeup starts weeks earlier. Our pre-bridal plans combine facials or HydraFacials, de-tan, body polishing, hair spa or keratin, waxing, manicure and pedicure, timed so you are glowing on the day. Grooms are welcome for haircuts, beard styling, facials and de-tan.",
    ],
    menu: [
      "Bridal makeup and hairstyling",
      "Engagement, sangeet and reception looks",
      "Pre-bridal packages — skin, hair, body and nails",
      "Body polishing and full-body de-tan",
      "Groom grooming — haircut, beard, facial and de-tan",
      "Family and bridesmaid makeup",
    ],
    goodFor: ["Brides planning 1 to 3 months ahead", "Grooms who want to look sharp", "Bridesmaids and family members", "Destination and day weddings"],
    steps: ["Bridal consultation and trial", "Pre-bridal skin and hair plan", "Final week: waxing, nails and polishing", "Wedding-day makeup and hair"],
    faqs: [
      { q: "When should I start pre-bridal treatments?", a: "Ideally 2 to 3 months before the wedding, so facials and hair treatments have time to show their full effect. Even 3 to 4 weeks can make a visible difference." },
      { q: "Do you do a bridal makeup trial?", a: "Yes, we recommend a trial a few weeks before the wedding to finalise your look." },
      { q: "Do you offer grooming for grooms?", a: "Yes. We offer haircuts, beard styling, facials, de-tan and manicures and pedicures for grooms." },
    ],
    related: ["makeup-artist-in-baner", "hydrafacial-in-baner", "body-polishing-in-baner"],
    image: IMG.makeup,
  },

  // ---------------------------------------------------------------- Men's grooming
  {
    slug: "mens-grooming-in-baner",
    name: "Men's Grooming & Beard",
    group: "Men's Grooming",
    audience: "Men",
    bookingName: "Hair Styling",
    title: "Men's Salon in Baner, Pune | Haircut, Beard Trim & Grooming",
    description:
      "Men's haircut, beard trim, beard styling, beard and hair colour, facials, de-tan and waxing in Baner, Pune. A unisex salon where men are truly welcome.",
    h1: "Men's Haircut, Beard & Grooming in Baner, Pune",
    summary: "Haircuts, beard trims and styling, colour, facials and grooming for men.",
    intro: [
      "Luxurious Looks is a unisex salon, and our men's grooming menu is just as complete as our women's. Get a sharp haircut from a stylist, senior stylist or art director, then finish with a beard trim or a full beard shape-up.",
      "Men also come to us for grey coverage, beard and moustache colour, hair spa, anti-dandruff treatment, clean-ups and facials, de-tan, waxing, manicures and pedicures — everything in one visit.",
    ],
    menu: [
      "Men's haircut and hair styling",
      "Beard trim and beard styling",
      "Men's global colour and Inoa colour",
      "Beard colour and moustache colour",
      "Hair spa, head massage and anti-dandruff treatment",
      "Men's facial, clean-up and de-tan",
      "Men's waxing — flavoured and cartridge wax",
      "Groom packages",
    ],
    goodFor: ["Regular cuts every 3 to 5 weeks", "Beard shaping and grey coverage", "Office, interview and event grooming", "Grooms before the wedding"],
    steps: ["Style consultation", "Wash and precision cut", "Beard trim or styling", "Finish with products and styling tips"],
    faqs: [
      { q: "Is Luxurious Looks only for women?", a: "No, it is a unisex salon and spa. Men are welcome for haircuts, beard grooming, colour, facials, spa and waxing." },
      { q: "How often should men get a haircut?", a: "Short styles look best with a trim every 3 to 4 weeks; longer styles every 5 to 8 weeks." },
      { q: "Can you colour my beard to match my hair?", a: "Yes, we offer beard and moustache colour in natural shades that blend with your hair." },
    ],
    related: ["haircut-in-baner", "facial-in-baner", "hair-spa-in-baner"],
    image: IMG.stations,
  },

  // ---------------------------------------------------------------- Spa & body
  {
    slug: "body-polishing-in-baner",
    name: "Body Polishing & Body Care",
    group: "Spa & Body",
    audience: "Women & Men",
    bookingName: "Spa & Massage",
    title: "Body Polishing in Baner, Pune | Full Body & Legs Polishing",
    description:
      "Full-body polishing, legs polishing and body masks in Baner, Pune — exfoliate, brighten and hydrate your skin before a wedding, holiday or event.",
    h1: "Body Polishing & Body Care in Baner, Pune",
    summary: "Full-body and legs polishing with exfoliation, masks and hydration for smooth, glowing skin.",
    intro: [
      "Body polishing exfoliates away dull, dry skin and tan, then nourishes and hydrates so the skin looks smooth and radiant everywhere — not just on the face.",
      "It is one of our most popular pre-bridal and pre-holiday treatments, and pairs beautifully with waxing and a de-tan.",
    ],
    menu: ["Full-body polishing", "Full legs polishing", "Body de-tan", "Body masks and hydration", "Back polishing"],
    goodFor: ["Pre-bridal and wedding glow", "Rough, dry or uneven skin", "Sun tan after a holiday", "Before a beach trip"],
    steps: ["Exfoliating scrub", "Brightening mask", "Warm rinse", "Hydrating body butter or lotion"],
    faqs: [
      { q: "How long does a body polishing take?", a: "A full-body polishing usually takes 60 to 90 minutes." },
      { q: "When should I book body polishing before a wedding?", a: "A week before the wedding, with a second session 2 to 3 days before for the best glow." },
      { q: "Can I wax and polish on the same day?", a: "Yes. Waxing first, then polishing, is a common combination." },
    ],
    related: ["bleach-detan-in-baner", "waxing-in-baner", "spa-massage-in-baner"],
    image: IMG.candles,
  },
  {
    slug: "spa-massage-in-baner",
    name: "Spa & Massage",
    group: "Spa & Body",
    audience: "Women & Men",
    bookingName: "Spa & Massage",
    title: "Spa in Baner, Pune | Relaxing Massage & Spa Rituals for Women & Men",
    description:
      "Unwind at our spa in Baner, Pune — relaxing massage with warm oils, head massage and spa rituals for women and men. Calm, hygienic and soothing.",
    h1: "Spa & Relaxing Massage in Baner, Pune",
    summary: "Warm-oil massage, head massage and spa rituals to release tension and reset.",
    intro: [
      "Sometimes the best beauty treatment is an hour to yourself. Our spa rituals use warm oils and slow, restorative massage to ease tight shoulders, a stiff neck and the stress of the week.",
      "Pair a massage with a hair spa, facial, pedicure or body polishing for a complete half-day of self-care in Baner. Couples and friends are welcome to book together.",
    ],
    menu: ["Relaxing warm-oil massage", "Head massage, with or without a wash", "Foot and hand care rituals", "Spa combinations with facials, hair spa and pedicures"],
    goodFor: ["Stress and muscle tension", "Better sleep and relaxation", "A gift for someone special", "A self-care day with friends"],
    steps: ["Consultation on pressure and focus areas", "Warm oil and massage", "Quiet rest", "Refresh and hydrate"],
    faqs: [
      { q: "Is the spa open to men?", a: "Yes, the spa is unisex and open to everyone." },
      { q: "What should I wear for a massage?", a: "Come as you are — we provide everything you need, and your privacy is respected throughout." },
      { q: "Can I combine a massage with other services?", a: "Yes. Many guests combine a massage with a hair spa, facial or pedicure. Call or WhatsApp us to plan the timing." },
    ],
    related: ["hair-spa-in-baner", "body-polishing-in-baner", "manicure-pedicure-in-baner"],
    image: IMG.spa,
  },
];

export const SERVICE_GROUPS: ServiceGroup[] = ["Hair", "Skin", "Hair Removal", "Nails", "Makeup", "Men's Grooming", "Spa & Body"];

export function getSeoService(slug: string): SeoService | undefined {
  return SEO_SERVICES.find((service) => service.slug === slug);
}

export function servicesInGroup(group: ServiceGroup): SeoService[] {
  return SEO_SERVICES.filter((service) => service.group === group);
}
