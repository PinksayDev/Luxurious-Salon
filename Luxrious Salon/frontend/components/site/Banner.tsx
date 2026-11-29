import Image from "next/image";
import { Reveal } from "@/components/ui/Reveal";
import { BANNER_IMAGE } from "@/lib/content";
import { SALON } from "@/lib/salon";

export function Banner() {
  return (
    <section className="banner" aria-label="An invitation to slow down">
      <Image {...BANNER_IMAGE} sizes="100vw" />
      <Reveal className="banner-copy container">
        <p className="eyebrow eyebrow-light">The {SALON.name} Experience</p>
        <p className="banner-quote">
          Slow down. You're in <em>good hands.</em>
        </p>
        <a className="btn btn-light" href="#booking">
          Reserve Your Visit
        </a>
      </Reveal>
    </section>
  );
}
