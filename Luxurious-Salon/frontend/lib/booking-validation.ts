import { SALON } from "@/lib/salon";

// Booking form rules — the same rules and messages as the original script.js.
// The backend repeats these checks in Phase 4, because browser checks can be bypassed.

export type BookingField = "name" | "phone" | "email" | "service" | "date" | "time" | "notes";
export type BookingValues = Record<BookingField, string>;
export type BookingErrors = Partial<Record<BookingField, string>>;

export const EMPTY_BOOKING: BookingValues = {
  name: "",
  phone: "",
  email: "",
  service: "",
  date: "",
  time: "",
  notes: "",
};

/** Fields in the order they appear on the form (used to focus the first error). */
export const FIELD_ORDER: BookingField[] = ["name", "phone", "email", "service", "date", "time", "notes"];

/** Today's date in the salon's timezone, as YYYY-MM-DD. */
export function todayInSalonTimeZone(): string {
  // The "en-CA" locale formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: SALON.timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

const validators: Record<BookingField, (value: string) => string> = {
  name: (value) => {
    if (!value) return "Please enter your name.";
    if (value.length < 2) return "Please enter your full name.";
    return "";
  },
  phone: (value) => {
    if (!value) return "Please enter a phone number so we can confirm your visit.";
    const digits = value.replace(/\D/g, "");
    if (!/^[+\d\s()-]+$/.test(value) || digits.length < 7 || digits.length > 15) {
      return "Please enter a valid phone number.";
    }
    return "";
  },
  email: (value) => {
    if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Please enter a valid email address.";
    return "";
  },
  service: (value) => (value ? "" : "Please choose a service."),
  date: (value) => {
    if (!value) return "Please choose a preferred date.";
    if (value < todayInSalonTimeZone()) return "Please choose today or a future date.";
    return "";
  },
  time: (value) => (value ? "" : "Please choose a preferred time."),
  notes: () => "",
};

/** Returns an error message for one field, or "" if it's valid. */
export function validateField(field: BookingField, value: string): string {
  return validators[field](value.trim());
}

/** Checks every field and returns only the ones with errors. */
export function validateBooking(values: BookingValues): BookingErrors {
  const errors: BookingErrors = {};
  for (const field of FIELD_ORDER) {
    const message = validateField(field, values[field]);
    if (message) errors[field] = message;
  }
  return errors;
}
