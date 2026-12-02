import type { Metadata, Viewport } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";
import { SALON } from "@/lib/salon";
import "@/styles/admin.css";

// Root layout for the admin panel — separate from the public website's layout,
// so the website's CSS and the admin's Tailwind styles never mix.

const playfair = Playfair_Display({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-playfair", display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], axes: ["opsz"], variable: "--font-dmsans", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Admin", template: `%s · Admin · ${SALON.name}` },
  robots: { index: false, follow: false }, // keep the admin panel out of search engines
};

export const viewport: Viewport = {
  themeColor: "#59413E",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // use the full screen on notched phones; CSS adds the safe-area padding
};

export default function AdminRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${playfair.variable} ${dmSans.variable}`}>{children}</body>
    </html>
  );
}
