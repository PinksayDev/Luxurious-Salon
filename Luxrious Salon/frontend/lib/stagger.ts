/**
 * Scroll-reveal delay for items in the same grid — the same stagger as the original
 * script.js: 0s, 0.12s, 0.24s, repeating every three items.
 * Kept in a plain (non-"use client") file so both server and browser components can use it.
 */
export const staggerDelay = (index: number) => (index % 3) * 0.12;
