"use client";

import { useEffect } from "react";
import { useActiveSection } from "@/hooks/useActiveSection";

// Bottom tab bar, like the navigation of a phone app. Shown on phones and tablets only
// (the desktop header is used on wide screens). Each tab jumps to a section of the page.
const TABS = [
  // "/#…" links work from every page: on the home page they scroll, elsewhere they open the home page there.
  { id: "home", href: "/#home", label: "Home", icon: HomeIcon, primary: false },
  { id: "services", href: "/services", label: "Services", icon: SparkleIcon, primary: false },
  { id: "booking", href: "/#booking", label: "Book", icon: CalendarIcon, primary: true },
  { id: "gallery", href: "/#gallery", label: "Gallery", icon: ImageIcon, primary: false },
  { id: "contact", href: "/#contact", label: "Contact", icon: PhoneIcon, primary: false },
] as const;

const SECTION_IDS = TABS.map((tab) => tab.id);

export function MobileTabBar() {
  const activeId = useActiveSection(SECTION_IDS);

  // Hide the bar while a text field has the on-screen keyboard open, so it doesn't sit on top of the field.
  useEffect(() => {
    const isField = (target: EventTarget | null) =>
      target instanceof HTMLElement && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT");
    const onFocusIn = (event: FocusEvent) => {
      if (isField(event.target)) document.body.classList.add("keyboard-open");
    };
    const onFocusOut = () => document.body.classList.remove("keyboard-open");
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      document.body.classList.remove("keyboard-open");
    };
  }, []);

  return (
    <nav className="mobile-tabbar" aria-label="App navigation">
      <ul className="mobile-tabbar-list">
        {TABS.map(({ id, href, label, icon: Icon, primary }) => {
          const active = activeId === id;
          return (
            <li key={id}>
              <a
                href={href}
                className={`mobile-tab${primary ? " is-primary" : ""}${active ? " is-active" : ""}`}
                aria-current={active ? "location" : undefined}
              >
                <span className="mobile-tab-icon" aria-hidden="true">
                  <Icon />
                </span>
                <span className="mobile-tab-label">{label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/* Inline icons (stroke style, inherit colour). */
function Svg({ children }: { children: React.ReactNode }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}
function HomeIcon() {
  return <Svg><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V20h14V9.5" /><path d="M10 20v-5h4v5" /></Svg>;
}
function SparkleIcon() {
  return <Svg><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /><path d="M19 17l.6 1.6L21 19l-1.4.4L19 21l-.6-1.6L17 19l1.4-.4z" /></Svg>;
}
function CalendarIcon() {
  return <Svg><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></Svg>;
}
function ImageIcon() {
  return <Svg><rect x="3.5" y="4.5" width="17" height="15" rx="2.5" /><circle cx="9" cy="10" r="1.8" /><path d="M20.5 16l-4.5-4.5L7 20" /></Svg>;
}
function PhoneIcon() {
  return <Svg><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1.5 1.5 0 0 1-1.5 1.5A15.5 15.5 0 0 1 3.5 5.5 1.5 1.5 0 0 1 5 4z" /></Svg>;
}
