"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

// Shares the selected service between "Book this service" links and the booking form
// (the original script.js filled in the form's service when a link was clicked).

interface BookingContextValue {
  service: string;
  setService: (service: string) => void;
}

const BookingContext = createContext<BookingContextValue | null>(null);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [service, setService] = useState("");

  // Service pages link here as /?service=Facials#booking — pre-select that service.
  useEffect(() => {
    const fromLink = new URLSearchParams(window.location.search).get("service");
    if (fromLink) setService(fromLink.slice(0, 80));
  }, []);

  return <BookingContext.Provider value={{ service, setService }}>{children}</BookingContext.Provider>;
}

export function useBooking(): BookingContextValue {
  const context = useContext(BookingContext);
  if (!context) throw new Error("useBooking must be used inside <BookingProvider>");
  return context;
}
