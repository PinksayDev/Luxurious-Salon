import type { Metadata, Viewport } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";
import { JsonLd } from "@/components/seo/Seo";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { InstallAppPrompt } from "@/components/site/InstallAppPrompt";
import { MobileTabBar } from "@/components/site/MobileTabBar";
import { HERO_IMAGES } from "@/lib/content";
import { SALON, SITE_URL } from "@/lib/salon";
import { salonJsonLd } from "@/lib/seo/site";
import "@/styles/site.css";

// Fonts are downloaded at build time and served from this website (faster, no Google request
// per visit). Their CSS variables replace the --font-display / --font-body values in site.css.
const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-body",
  display: "swap",
});

const TITLE = `${SALON.name} | Best Unisex Salon & Spa in Baner, Pune`;
const DESCRIPTION =
  "Unisex salon & spa on Pancard Club Road, Baner, Pune. Haircuts, hair colour, keratin, hair spa, facials, HydraFacial, waxing, nails, bridal makeup & men's grooming.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: `%s | ${SALON.name}` },
  description: DESCRIPTION,
  applicationName: SALON.name,
  category: "beauty",
  // Each page sets its own canonical address; none is set here, so pages never point to the home page by mistake.
  // Google Search Console / Bing ownership codes: set GOOGLE_SITE_VERIFICATION / BING_SITE_VERIFICATION on Vercel.
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  openGraph: {
    type: "website",
    siteName: SALON.name,
    title: TITLE,
    description: DESCRIPTION,
    url: "/",
    locale: "en_IN",
    images: [{ url: HERO_IMAGES.main.src, alt: HERO_IMAGES.main.alt }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
  // Home-screen install on iPhone/iPad: opens full-screen with the salon's name and icon.
  appleWebApp: { capable: true, title: SALON.name, statusBarStyle: "default" },
  // Older iOS versions only read the Apple-prefixed tag, so send both.
  other: { "apple-mobile-web-app-capable": "yes" },
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  formatDetection: { telephone: true, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#F7EDE8",
  width: "device-width",
  initialScale: 1,
  // Lets the page draw under the phone's notch and gesture bar; CSS adds safe-area padding.
  viewportFit: "cover",
};

export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* Marks that JavaScript is running, so scroll-reveal content starts hidden (as in the original). */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('has-js')" }} />
        {/* Tells search engines this is a unisex beauty salon & spa in Baner, Pune (address, hours, services). */}
        <JsonLd data={salonJsonLd()} />
      </head>
      <body className={`${playfair.variable} ${dmSans.variable}`}>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Header />
        {children}
        <Footer />
        <MobileTabBar />
        <InstallAppPrompt />
      </body>
    </html>
  );
}
