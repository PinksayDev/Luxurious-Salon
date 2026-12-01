import Image from "next/image";
import { InstagramIcon } from "@/components/site/SocialIcons";
import { Reveal } from "@/components/ui/Reveal";
import { CONTACT_IMAGE } from "@/lib/content";
import { OPENING_HOURS, SALON } from "@/lib/salon";

export function Contact() {
  return (
    <section className="contact section" id="contact" aria-labelledby="contact-title">
      <div className="contact-inner container">
        <Reveal className="contact-copy">
          <p className="eyebrow">Visit Us</p>
          <h2 id="contact-title">
            We saved you <em>a seat</em>
          </h2>

          <div className="contact-grid">
            <div className="contact-block">
              <h3>Address</h3>
              <p>
                {SALON.addressLines.map((line, index) => (
                  <span key={line}>
                    {index > 0 && <br />}
                    {line}
                  </span>
                ))}
              </p>
              <a className="link-arrow" href={SALON.mapsUrl} target="_blank" rel="noopener noreferrer">
                Get directions <span aria-hidden="true">↗</span>
              </a>
            </div>
            <div className="contact-block">
              <h3>Contact</h3>
              <p>
                <a href={SALON.phoneHref}>{SALON.phoneDisplay}</a>
                <br />
                <a href={SALON.whatsappHref} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
                <br />
                <a href={`mailto:${SALON.email}`}>{SALON.email}</a>
              </p>
            </div>
            <div className="contact-block">
              <h3>Opening Hours</h3>
              <dl className="hours">
                {OPENING_HOURS.map((row) => (
                  <div key={row.days}>
                    <dt>{row.days}</dt>
                    <dd>{row.time}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="contact-block">
              <h3>Follow Us</h3>
              <ul className="social-list">
                <li>
                  <a href={SALON.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                    <InstagramIcon />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </Reveal>

        <Reveal as="figure" className="contact-photo">
          <Image {...CONTACT_IMAGE} sizes="(max-width: 960px) 100vw, 45vw" />
        </Reveal>
      </div>
    </section>
  );
}
