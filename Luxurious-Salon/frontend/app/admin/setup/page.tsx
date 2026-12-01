import type { Metadata } from "next";
import { SetupView } from "@/components/admin/views/SetupView";

export const metadata: Metadata = { title: "Initial account setup" };

export default function AdminSetupPage() {
  return <SetupView />;
}
