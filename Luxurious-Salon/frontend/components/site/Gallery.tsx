"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { staggerDelay } from "@/lib/stagger";
import { useInView } from "@/hooks/useInView";
import type { GalleryImage } from "@/types/content";

// The grid has a 7-tile pattern (g-1 … g-7) of large and small tiles.
// With more than 7 photos the pattern simply repeats.
const tileClass = (index: number) => `g-${(index % 7) + 1}`;
const isWideTile = (index: number) => index % 7 === 0 || index % 7 === 6;

export function Gallery({ images }: { images: GalleryImage[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [current, setCurrent] = useState(0);

  const count = images.length;
  const show = useCallback((index: number) => setCurrent(((index % count) + count) % count), [count]);

  const open = (index: number) => {
    show(index);
    dialogRef.current?.showModal();
    document.body.classList.add("menu-open");
  };
  const close = () => dialogRef.current?.close();

  // When the viewer closes (button, Esc or backdrop): unlock scrolling and return focus to the photo.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => {
      document.body.classList.remove("menu-open");
      itemRefs.current[current]?.focus();
    };
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, [current]);

  if (count === 0) return null;
  const active = images[current] ?? images[0];

  return (
    <section className="gallery section" id="gallery" aria-labelledby="gallery-title">
      <div className="container">
        <Reveal as="header" className="section-head section-head-split">
          <div>
            <p className="eyebrow">Gallery</p>
            <h2 id="gallery-title">
              Inside the <em>studio</em>
            </h2>
          </div>
          <p>Soft light, quiet corners and the small details that make a visit feel special.</p>
        </Reveal>

        <div className="gallery-grid">
          {images.map((image, index) => (
            <GalleryTile
              key={image.src}
              image={image}
              className={`gallery-item ${tileClass(index)}`}
              delay={staggerDelay(index)}
              sizes={isWideTile(index) ? "(max-width: 960px) 100vw, 50vw" : "(max-width: 960px) 50vw, 25vw"}
              buttonRef={(el) => {
                itemRefs.current[index] = el;
              }}
              onOpen={() => open(index)}
            />
          ))}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className="lightbox"
        id="lightbox"
        aria-label="Gallery image viewer"
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") show(current - 1);
          if (event.key === "ArrowRight") show(current + 1);
        }}
      >
        <button className="lightbox-close" type="button" aria-label="Close image" onClick={close}>
          ×
        </button>
        <button className="lightbox-nav lightbox-prev" type="button" aria-label="Previous image" onClick={() => show(current - 1)}>
          ←
        </button>
        <figure className="lightbox-figure">
          <Image src={active.src} alt={active.alt} width={active.width} height={active.height} sizes="100vw" />
          <figcaption>{active.caption}</figcaption>
        </figure>
        <button className="lightbox-nav lightbox-next" type="button" aria-label="Next image" onClick={() => show(current + 1)}>
          →
        </button>
      </dialog>
    </section>
  );
}

interface GalleryTileProps {
  image: GalleryImage;
  className: string;
  delay: number;
  sizes: string;
  buttonRef: (el: HTMLButtonElement | null) => void;
  onOpen: () => void;
}

// Each tile is a button (opens the viewer) that also fades in on scroll.
function GalleryTile({ image, className, delay, sizes, buttonRef, onOpen }: GalleryTileProps) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const visible = useInView(ref);

  return (
    <button
      ref={(el) => {
        ref.current = el;
        buttonRef(el);
      }}
      className={`${className}${visible ? " is-visible" : ""}`}
      type="button"
      data-reveal=""
      style={delay ? ({ "--reveal-delay": `${delay}s` } as CSSProperties) : undefined}
      aria-label={`View larger: ${image.alt}`}
      onClick={onOpen}
    >
      <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes={sizes} />
      <span className="gallery-caption">{image.caption}</span>
    </button>
  );
}
