import type { Metadata } from "next";
import { CtaBand, PageHero } from "@/components/seo/Seo";
import { SALON } from "@/lib/salon";
import { OFFERS } from "@/lib/seo/site";

export const metadata: Metadata = {
  title: "Salon Offers, Packages & Membership in Baner, Pune",
  description:
    "Salon offers in Baner, Pune: buy-one-get-one combos, a loyalty reward, prepaid beauty packages worth up to 50% extra, and a family membership.",
  alternates: { canonical: "/offers" },
  openGraph: { url: "/offers" },
};

export default function OffersPage() {
  return (
    <main id="main">
      <PageHero
        eyebrow="Offers & Packages"
        title="Salon Offers, Packages & Membership"
        lead="Rewarding your loyalty — more beauty, more value, every visit."
        crumbs={[{ name: "Offers", path: "/offers" }]}
      />

      <section className="section seo-section">
        <div className="container">
          <h2 className="seo-h2">{OFFERS.comboTitle}</h2>
          <p className="muted">Book the first service and enjoy the second as our compliment. Valid on these combinations only:</p>
          <ul className="offer-chips">
            {OFFERS.combos.map((combo) => (
              <li key={combo}>{combo}</li>
            ))}
          </ul>

          <h2 className="seo-h2 seo-h2-spaced">Loyalty reward</h2>
          <p>{OFFERS.loyalty}</p>
        </div>
      </section>

      <section className="section seo-section seo-tint">
        <div className="container">
          <h2 className="seo-h2">Prepaid beauty packages</h2>
          <p className="muted">Pay once and enjoy services worth more, across hair, skin, nails and spa.</p>
          <ul className="package-grid">
            {OFFERS.packages.map((pack) => (
              <li className="package-card" key={pack.name}>
                <h3>{pack.name}</h3>
                <p className="package-price">{pack.price}</p>
                <p>{pack.text}</p>
                <dl>
                  <div>
                    <dt>Services worth</dt>
                    <dd>{pack.worth}</dd>
                  </div>
                  <div>
                    <dt>Extra value</dt>
                    <dd>{pack.benefit}</dd>
                  </div>
                  <div>
                    <dt>Valid for</dt>
                    <dd>{pack.validity}</dd>
                  </div>
                </dl>
              </li>
            ))}
            <li className="package-card package-card-accent">
              <h3>Family Membership</h3>
              <p className="package-price">{OFFERS.membership.price}</p>
              <p>{OFFERS.membership.text}</p>
              <dl>
                <div>
                  <dt>Valid for</dt>
                  <dd>{OFFERS.membership.validity}</dd>
                </div>
              </dl>
            </li>
          </ul>
          <p className="muted">
            Offers and packages may change. Call <a href={SALON.phoneHref}>{SALON.phoneDisplay}</a> or ask at the salon for full terms.
          </p>
        </div>
      </section>

      <CtaBand title="Claim your offer" />
    </main>
  );
}
