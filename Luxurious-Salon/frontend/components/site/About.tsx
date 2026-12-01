import Image from "next/image";
import { Reveal } from "@/components/ui/Reveal";
import { ABOUT_IMAGE } from "@/lib/content";
import { SALON } from "@/lib/salon";
import { staggerDelay } from "@/lib/stagger";

const PHILOSOPHY = [
  {
    title: "Personalised Attention",
    text: "Every visit begins with understanding your preferences and the beauty experience you are looking for.",
  },
  {
    title: "Thoughtful Care",
    text: "We believe beauty services should combine attention to detail, comfort and care at every step.",
  },
  {
    title: "A Space to Unwind",
    text: "Enjoy a welcoming atmosphere where you can take a break from your routine and make time for yourself.",
  },
];

// The About section uses exactly one photograph; everything else is typography and colour.
export function About() {
  return (
    <section className="about section" id="about" aria-labelledby="about-title">
      {/* Introduction — one salon photograph left (same size as the Home hero photo), text right */}
      <div className="about-intro container">
        <Reveal as="figure" className="about-frame">
          <Image {...ABOUT_IMAGE} sizes="(max-width: 640px) 289px, 34vw" />
        </Reveal>

        <Reveal className="about-copy">
          <p className="eyebrow">Our Story</p>
          <h2 id="about-title">
            Where beauty meets the art of <em>self-care.</em>
          </h2>
          <p className="about-text">
            At {SALON.name}, beauty is more than just an appearance. It is about feeling confident, relaxed and
            beautifully yourself. We create a welcoming space where thoughtful care, professional beauty services and
            moments of relaxation come together.
          </p>
          <a className="btn btn-outline" href="#services">
            Explore Our Services
          </a>
        </Reveal>
      </div>

      {/* Philosophy — text only */}
      <div className="about-philosophy container">
        <Reveal as="header" className="about-philosophy-head">
          <p className="eyebrow">Our Philosophy</p>
          <h3>
            Beauty, thoughtfully <em>considered.</em>
          </h3>
        </Reveal>
        <div className="philosophy-list">
          {PHILOSOPHY.map((item, index) => (
            <Reveal as="article" className="philosophy-item" delay={staggerDelay(index)} key={item.title}>
              <span className="philosophy-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <h4>{item.title}</h4>
              <p>{item.text}</p>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Closing — typography on a cocoa band, no photograph */}
      <div className="about-closing">
        <Reveal className="about-closing-inner container">
          <span className="about-closing-line" aria-hidden="true" />
          <h3>
            Your time. Your beauty. <em>Your moment.</em>
          </h3>
          <p>Make space for yourself and enjoy a beauty experience designed around you.</p>
          <a className="btn btn-light" href="#booking">
            Book Your Appointment
          </a>
        </Reveal>
      </div>
    </section>
  );
}
