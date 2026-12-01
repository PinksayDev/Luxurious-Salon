"use client";

import type { AnchorHTMLAttributes } from "react";
import { useBooking } from "@/components/site/BookingProvider";

interface BookServiceLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  /** The service to pre-select in the booking form. */
  service: string;
}

/** A link to the booking form that also selects the given service. */
export function BookServiceLink({ service, onClick, ...rest }: BookServiceLinkProps) {
  const { setService } = useBooking();
  return (
    <a
      href="#booking"
      onClick={(event) => {
        setService(service);
        onClick?.(event);
      }}
      {...rest}
    />
  );
}
