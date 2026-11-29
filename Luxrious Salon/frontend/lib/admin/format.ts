import type { AppointmentStatus } from "@/types/admin";

// Display helpers for the admin panel (Indian English formatting: 28 Nov 2026, ₹1,500).

const LOCALE = "en-IN";

/** "2026-11-28" → "Fri, 28 Nov 2026" */
export function formatDate(dateOnly: string): string {
  const date = new Date(`${dateOnly}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateOnly;
  return date.toLocaleDateString(LOCALE, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

/** "2026-11-28" → "28 Nov" (chart labels) */
export function formatShortDate(dateOnly: string): string {
  const date = new Date(`${dateOnly}T00:00:00`);
  return date.toLocaleDateString(LOCALE, { day: "numeric", month: "short" });
}

/** ISO timestamp → "24 Nov 2026, 1:05 pm" */
export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString(LOCALE, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
}

/** ISO timestamp → "5 min ago" / "3 days ago" / "24 Nov" */
export function formatRelative(iso: string, now = new Date()): string {
  const seconds = Math.round((now.getTime() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;
  return new Date(iso).toLocaleDateString(LOCALE, { day: "numeric", month: "short" });
}

const rupees = new Intl.NumberFormat(LOCALE, { style: "currency", currency: "INR", maximumFractionDigits: 2, minimumFractionDigits: 0 });
export const formatPrice = (price: number | null) => (price === null ? "—" : rupees.format(price));

export const formatDuration = (minutes: number | null) => {
  if (minutes === null) return "—";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h} hr${m ? ` ${m} min` : ""}` : `${m} min`;
};

/** "+919876543210" → "+91 98765 43210" */
export function formatPhone(phone: string): string {
  const match = /^\+91(\d{5})(\d{5})$/.exec(phone);
  return match ? `+91 ${match[1]} ${match[2]}` : phone;
}

export const STATUS_LABELS: Record<AppointmentStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

/** Must match backend/src/common/constants.ts → STATUS_TRANSITIONS. */
export const STATUS_TRANSITIONS: Record<AppointmentStatus, AppointmentStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: ["PENDING"],
};
