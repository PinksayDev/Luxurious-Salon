import type { MetadataRoute } from "next";
import { SALON } from "@/lib/salon";

// The web app manifest. When a guest adds the site to their home screen (Android Chrome or iOS Safari),
// this decides the name, icon, colours and that it opens full-screen with no browser address bar.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SALON.name} — Salon & Spa`,
    short_name: SALON.name,
    description: "Book your appointment, explore our services and see our latest work.",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait",
    background_color: "#F7EDE8",
    theme_color: "#F7EDE8",
    categories: ["lifestyle", "health", "beauty"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
