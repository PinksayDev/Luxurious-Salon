import type { Metadata } from "next";
import { UsersView } from "@/components/admin/views/UsersView";

export const metadata: Metadata = { title: "Staff logins" };

export default function StaffPage() {
  return <UsersView />;
}
