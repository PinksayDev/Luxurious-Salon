import Link from "next/link";
import { SALON } from "@/lib/salon";
import { BLOG_POSTS } from "@/lib/seo/blog";
import { SEO_SERVICES } from "@/lib/seo/services";

const EXPLORE_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/offers", label: "Offers" },
  { href: "/#gallery", label: "Gallery" },
  { href: "/blog", label: "Blog" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

// Footer link lists — every page on the site is reachable from every other page.
const FOR_WOMEN = ["haircut-in-baner", "hair-colour-in-baner", "hair-highlights-balayage-in-baner", "keratin-treatment-in-baner", "facial-in-baner", "hydrafacial-in-baner", "waxing-in-baner", "threading-in-baner", "nail-extensions-in-baner", "bridal-makeup-in-baner"];
const FOR_MEN_AND_SPA = ["mens-grooming-in-baner", "hair-spa-in-baner", "hair-treatments-in-baner", "bleach-detan-in-baner", "manicure-pedicure-in-baner", "makeup-artist-in-baner", "body-polishing-in-baner", "spa-massage-in-baner"];
const linkFor = (slug: string) => SEO_SERVICES.find((service) => service.slug === slug)!;

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-top container">
        <div className="footer-brand">
          <Link className="brand brand-light" href="/" aria-label={`${SALON.name} — home`}>
            <span className="brand-name">
              {SALON.brandLead} <em>{SALON.brandAccent}</em>
            </span>
            <span className="brand-tag">Unisex Salon &amp; Spa</span>
          </Link>
          <p>Unisex salon &amp; spa in Baner, Pune — thoughtful beauty for her and him.</p>
          <Link className="btn btn-primary" href="/#booking">
            Book Appointment
          </Link>
        </div>

        <nav className="footer-col footer-explore" aria-label="Footer navigation">
          <h3>Explore</h3>
          <ul>
            {EXPLORE_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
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

      <nav className="footer-links container" aria-label="Services and guides">
        <div>
          <h3>
            <Link href="/ladies-salon-in-baner">Ladies salon in Baner</Link>
          </h3>
          <ul>
            {FOR_WOMEN.map((slug) => (
              <li key={slug}>
                <Link href={`/services/${slug}`}>{linkFor(slug).name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>
            <Link href="/mens-salon-in-baner">Men&apos;s salon &amp; spa in Baner</Link>
          </h3>
          <ul>
            {FOR_MEN_AND_SPA.map((slug) => (
              <li key={slug}>
                <Link href={`/services/${slug}`}>{linkFor(slug).name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>
            <Link href="/blog">Beauty guides</Link>
          </h3>
          <ul>
            {BLOG_POSTS.slice(0, 6).map((post) => (
              <li key={post.slug}>
                <Link href={`/blog/${post.slug}`}>{post.title.split(":")[0]}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>
            <Link href="/areas-we-serve">Areas we serve</Link>
          </h3>
          <p>Baner · Balewadi · Pancard Club Road · Pashan · Aundh · Sus · Mahalunge · Bavdhan · Wakad · Hinjewadi</p>
        </div>
      </nav>

      <div className="footer-bottom container">
        <p>
          © <span id="year">{new Date().getFullYear()}</span> {SALON.name}, Baner, Pune. All rights reserved.
        </p>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
