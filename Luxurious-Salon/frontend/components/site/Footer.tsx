import { SALON } from "@/lib/salon";

const EXPLORE_LINKS = [
  { href: "#home", label: "Home" },
  { href: "#about", label: "About" },
  { href: "#services", label: "Services" },
  { href: "#gallery", label: "Gallery" },
  { href: "#testimonials", label: "Reviews" },
  { href: "#contact", label: "Contact" },
];

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-top container">
        <div className="footer-brand">
          <a className="brand brand-light" href="#home" aria-label={`${SALON.name} — back to top`}>
            <span className="brand-name">
              {SALON.brandLead} <em>{SALON.brandAccent}</em>
            </span>
            <span className="brand-tag">Salon &amp; Spa</span>
          </a>
          <p>Thoughtful beauty, in a space made for slowing down.</p>
          <a className="btn btn-primary" href="#booking">
            Book Appointment
          </a>
        </div>

        <nav className="footer-col footer-explore" aria-label="Footer navigation">
          <h3>Explore</h3>
          <ul>
            {EXPLORE_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="footer-col footer-visit">
          <h3>Visit</h3>
          <address>
            {SALON.addressLines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </address>
          <a className="footer-link-arrow" href={SALON.mapsUrl} target="_blank" rel="noopener noreferrer">
            Get directions <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div className="footer-col footer-contact">
          <h3>Contact</h3>
          <ul>
            <li>
              <a href={SALON.phoneHref}>{SALON.phoneDisplay}</a>
            </li>
            <li>
              <a href={SALON.whatsappHref} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
            </li>
            <li>
              <a href={`mailto:${SALON.email}`}>{SALON.email}</a>
            </li>
            <li className="footer-hours">{SALON.hoursSummary}</li>
          </ul>
        </div>

        <div className="footer-col footer-follow">
          <h3>Follow</h3>
          <ul>
            <li>
              <a href={SALON.social.instagram} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom container">
        <p>
          © <span id="year">{new Date().getFullYear()}</span> {SALON.name}. All rights reserved.
        </p>
        <a href="#home">Back to top ↑</a>
      </div>
    </footer>
  );
}
