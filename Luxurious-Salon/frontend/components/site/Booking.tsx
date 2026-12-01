import { BookingForm } from "@/components/site/BookingForm";
import { Reveal } from "@/components/ui/Reveal";
import { SALON } from "@/lib/salon";

interface BookingProps {
  serviceOptions: { id: string; name: string }[];
  timeSlots: readonly string[];
}

export function Booking({ serviceOptions, timeSlots }: BookingProps) {
  return (
    <section className="booking section" id="booking" aria-labelledby="booking-title">
      <div className="booking-inner container">
        <Reveal className="booking-copy">
          <p className="eyebrow">Book an Appointment</p>
          <h2 id="booking-title">
            Let's make a little <em>time for you</em>
          </h2>
          <p className="lead">
            Tell us what you'd like and when suits you best. We'll get in touch to confirm the perfect time.
          </p>
          <ul className="booking-steps">
            <li>
              <span>1</span>Choose your service and a preferred date.
            </li>
            <li>
              <span>2</span>We'll call or message to confirm availability.
            </li>
            <li>
              <span>3</span>Arrive a few minutes early and simply relax.
            </li>
          </ul>
          <p className="booking-alt">
            Prefer to talk? Call <a href={SALON.phoneHref}>{SALON.phoneDisplay}</a> or{" "}
            <a href={SALON.whatsappHref} target="_blank" rel="noopener noreferrer">message us on WhatsApp</a>.
          </p>
        </Reveal>

        <BookingForm serviceOptions={serviceOptions} timeSlots={timeSlots} />
      </div>
    </section>
  );
}
