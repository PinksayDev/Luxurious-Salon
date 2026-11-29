import type { NextConfig } from "next";

// Address of the NestJS backend. Set it in .env.local (your PC) or in Vercel's
// environment variables (production). Falls back to the local backend for development.
const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:3002").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  // Don't advertise the framework in response headers.
  poweredByHeader: false,

  images: {
    // Only these image hosts may be optimised by next/image.
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
      { protocol: "https", hostname: "res.cloudinary.com", pathname: "/**" },
    ],
  },

  // The browser always calls /api/... on the Vercel address. Next.js forwards those
  // requests to the backend, so the admin login cookie stays first-party (same site).
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiUrl}/api/:path*` }];
  },
};

export default nextConfig;
