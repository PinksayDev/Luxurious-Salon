import Image from "next/image";
import { HERO_IMAGES } from "@/lib/content";
import { SALON } from "@/lib/salon";

export function Hero() {
  return (
    <section className="hero" id="home" aria-labelledby="hero-title">
      <div className="hero-inner container">
        <div className="hero-copy">
          <p className="eyebrow">Unisex Salon &amp; Spa · Baner, Pune</p>
          <h1 id="hero-title">
            <span>Beauty that feels like luxury,</span>
            <em>only at {SALON.name}.</em>
          </h1>
          <p className="hero-lead">
            Hair, skin, nails, makeup and spa for women and men on Pancard Club Road, Baner. Thoughtful care that helps you look
            beautiful and feel confident.
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#booking">
              Book Appointment
            </a>
            <a className="btn btn-outline" href="#services">
              Explore Services
            </a>
          </div>
          <dl className="hero-meta">
            <div>
              <dt>Open</dt>
              <dd>{SALON.hoursSummary}</dd>
            </div>
            <div>
              <dt>Find us</dt>
              <dd>{SALON.addressArea}</dd>
            </div>
          </dl>
        </div>

        <div className="hero-media">
          <figure className="hero-photo hero-photo-main">
            <Image {...HERO_IMAGES.main} sizes="(max-width: 960px) 620px, 50vw" preload />
          </figure>
          <figure className="hero-photo hero-photo-inset">
            <Image {...HERO_IMAGES.inset} sizes="(max-width: 960px) 250px, 20vw" preload />
          </figure>
        </div>
      </div>
    </section>
  );
}
