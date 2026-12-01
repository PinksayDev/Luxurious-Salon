import type { Metadata } from "next";
import { CustomersView } from "@/components/admin/views/CustomersView";

export const metadata: Metadata = { title: "Customers" };

export default function CustomersPage() {
  return <CustomersView />;
}
