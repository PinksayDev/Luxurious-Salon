import type { Metadata } from "next";
import { GalleryView } from "@/components/admin/views/GalleryView";

export const metadata: Metadata = { title: "Gallery" };

export default function GalleryPage() {
  return <GalleryView />;
}
