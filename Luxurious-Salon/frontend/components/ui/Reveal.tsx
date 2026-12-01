"use client";

import { useRef, type CSSProperties, type HTMLAttributes } from "react";
import { useInView } from "@/hooks/useInView";

type RevealTag = "div" | "figure" | "header" | "article";

interface RevealProps extends HTMLAttributes<HTMLElement> {
  /** Which HTML element to render (keeps the original markup). */
  as?: RevealTag;
  /** Stagger delay in seconds, for items in the same grid. */
  delay?: number;
}

/**
 * Fades its content up when it scrolls into view — the original `data-reveal` behaviour.
 * The animation itself is defined in site.css (`.has-js [data-reveal]` / `.is-visible`).
 */
export function Reveal({ as: Tag = "div", delay = 0, className, style, ...rest }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const visible = useInView(ref);

  const classes = [className, visible ? "is-visible" : null].filter(Boolean).join(" ") || undefined;
  const mergedStyle = delay ? ({ ...style, "--reveal-delay": `${delay}s` } as CSSProperties) : style;

  return <Tag ref={ref as never} data-reveal="" className={classes} style={mergedStyle} {...rest} />;
}
