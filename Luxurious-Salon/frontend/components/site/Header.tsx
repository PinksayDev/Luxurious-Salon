"use client";

import { useEffect, useRef, useState } from "react";
import { useActiveSection } from "@/hooks/useActiveSection";
import { useScrolled } from "@/hooks/useScrolled";
import { SALON } from "@/lib/salon";

const NAV_LINKS = [
  { href: "#home", label: "Home" },
  { href: "#about", label: "About" },
  { href: "#services", label: "Services" },
  { href: "#gallery", label: "Gallery" },
  { href: "#testimonials", label: "Reviews" },
  { href: "#contact", label: "Contact" },
] as const;

const SECTION_IDS = NAV_LINKS.map((link) => link.href.slice(1));

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const scrolled = useScrolled(8);
  const activeId = useActiveSection(SECTION_IDS);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Stop the page scrolling behind the open mobile menu.
  useEffect(() => {
    document.body.classList.toggle("menu-open", menuOpen);
    return () => document.body.classList.remove("menu-open");
  }, [menuOpen]);

  // Escape closes the menu and returns focus to the menu button.
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  // Close the menu if the window is widened to desktop size.
  useEffect(() => {
    const query = window.matchMedia("(max-width: 960px)");
    const onChange = (event: MediaQueryListEvent) => {
      if (!event.matches) setMenuOpen(false);
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}`} id="top">
      <div className="header-inner container">
        <a className="brand" href="#home" aria-label={`${SALON.name} — home`}>
          <span className="brand-name">
            {SALON.brandLead} <em>{SALON.brandAccent}</em>
          </span>
          <span className="brand-tag">Salon &amp; Spa</span>
        </a>

        <nav className={`main-nav${menuOpen ? " is-open" : ""}`} id="main-nav" aria-label="Main navigation">
          <ul className="nav-list">
            {NAV_LINKS.map(({ href, label }) => {
              const active = activeId === href.slice(1);
              return (
                <li key={href}>
                  <a
                    className={`nav-link${active ? " is-active" : ""}`}
                    href={href}
                    aria-current={active ? "location" : undefined}
                    onClick={closeMenu}
                  >
                    {label}
                  </a>
                </li>
              );
            })}
          </ul>
          <a className="btn btn-primary nav-book" href="#booking" onClick={closeMenu}>
            Book Appointment
          </a>
        </nav>

        <button
          ref={toggleRef}
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </header>
  );
}
