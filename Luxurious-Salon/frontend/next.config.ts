import type { NextConfig } from "next";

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

  // Native and database packages are loaded by Node directly, not bundled into the website's code.
  serverExternalPackages: ["argon2", "cloudinary"],
};

export default nextConfig;
