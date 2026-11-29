"use client";

import { useEffect, useState, type RefObject } from "react";

const OPTIONS: IntersectionObserverInit = { threshold: 0.12, rootMargin: "0px 0px -40px 0px" };

/** Becomes true the first time the element scrolls into view, then stays true (scroll reveal). */
export function useInView(ref: RefObject<Element | null>): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (!("IntersectionObserver" in window)) {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setInView(true);
        observer.disconnect();
      }
    }, OPTIONS);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return inView;
}
