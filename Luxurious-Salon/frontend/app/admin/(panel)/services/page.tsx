import type { Metadata } from "next";
import { ServicesView } from "@/components/admin/views/ServicesView";

export const metadata: Metadata = { title: "Services" };

export default function ServicesPage() {
  return <ServicesView />;
}
