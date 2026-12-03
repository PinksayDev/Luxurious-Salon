import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Content Security Policy: the browser only loads scripts, images, frames and connections from the
// places listed here, which blocks most injected-script (XSS) attacks.
// - Scripts: this site only. Next.js needs inline scripts for hydration ('unsafe-inline'); the dev server also needs 'unsafe-eval'.
// - Images: this site plus https (Unsplash, Cloudinary and Google reviewer photos).
// - Connections: this site plus Cloudinary (admin photo uploads go straight from the browser to Cloudinary).
// - Frames: the Google Map on the contact page.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' https://api.cloudinary.com${isDev ? " ws: wss:" : ""}`,
  "frame-src https://www.google.com https://maps.google.com",
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "manifest-src 'self'",
  "worker-src 'self' blob:",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  // Always use HTTPS for two years (includes subdomains, ready for the browser preload list).
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  // Don't let other websites show this site inside a frame (clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  // Don't let browsers guess file types (stops some script tricks).
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Send only the site name (not full page addresses) to other websites.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Switch off browser features the site never uses.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
];

// The admin panel and its API: never stored by browsers or shared caches, never shown in search results.
const privateHeaders = [
  { key: "Cache-Control", value: "no-store, max-age=0" },
  { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
];

const nextConfig: NextConfig = {
  // Don't advertise the framework in response headers.
  poweredByHeader: false,

  images: {
    // Smaller modern formats: AVIF first, then WebP (the browser picks the best it supports).
    formats: ["image/avif", "image/webp"],
    // Keep optimised photos cached for 31 days instead of re-processing them.
    minimumCacheTTL: 2_678_400,
    // Only these image hosts may be optimised by next/image.
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
      { protocol: "https", hostname: "res.cloudinary.com", pathname: "/**" },
    ],
  },

  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/admin/:path*", headers: privateHeaders },
      { source: "/admin", headers: privateHeaders },
      { source: "/api/admin/:path*", headers: privateHeaders },
      { source: "/api/auth/:path*", headers: privateHeaders },
      // Photos and icons in /public: cache for a week, refresh quietly in the background afterwards.
      { source: "/images/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }] },
      { source: "/icons/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }] },
    ];
  },

  // Native and database packages are loaded by Node directly, not bundled into the website's code.
  serverExternalPackages: ["argon2", "cloudinary"],
};

export default nextConfig;
