"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ComponentType, type ReactNode, type SVGProps } from "react";
import { SALON } from "@/lib/salon";
import { useAuth } from "./AuthProvider";
import {
  CalendarIcon,
  CloseIcon,
  DashboardIcon,
  ExternalIcon,
  ImageIcon,
  LogoutIcon,
  MenuIcon,
  SettingsIcon,
  ShieldIcon,
  SparkleIcon,
  StarIcon,
  UsersIcon,
} from "./Icons";

const NAV: { href: string; label: string; icon: ComponentType<SVGProps<SVGSVGElement>>; ownerOnly?: boolean }[] = [
  { href: "/admin/dashboard", label: "Dashboard", icon: DashboardIcon },
  { href: "/admin/appointments", label: "Appointments", icon: CalendarIcon },
  { href: "/admin/customers", label: "Customers", icon: UsersIcon },
  { href: "/admin/services", label: "Services", icon: SparkleIcon },
  { href: "/admin/gallery", label: "Gallery", icon: ImageIcon },
  { href: "/admin/reviews", label: "Reviews", icon: StarIcon },
  { href: "/admin/staff", label: "Staff logins", icon: ShieldIcon, ownerOnly: true },
  { href: "/admin/settings", label: "Settings", icon: SettingsIcon },
];

/** Sidebar + top bar around every admin page. On phones the sidebar slides in from a menu button. */
export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { admin, logout, isOwner } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const current = NAV.find((item) => pathname.startsWith(item.href));
  const today = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());

  const sidebar = (
    <div className="flex h-full flex-col border-r border-cocoa/10 bg-[#f7f1eb] text-cocoa">
      <div className={`flex items-center justify-between px-5 pt-7 pb-8 ${sidebarCollapsed ? "lg:justify-center lg:px-3" : ""}`}>
        <Link href="/admin/dashboard" className={`flex min-w-0 flex-col leading-none ${sidebarCollapsed ? "lg:items-center" : ""}`} title={SALON.name}>
          <span className={`font-display text-[1.45rem] ${sidebarCollapsed ? "lg:hidden" : ""}`}>
            {SALON.brandLead} <em className="text-rose-deep">{SALON.brandAccent}</em>
          </span>
          <span className={`hidden font-display text-2xl text-rose-deep ${sidebarCollapsed ? "lg:block" : ""}`}>LL</span>
          <span className={`mt-2 text-[10px] font-semibold tracking-[0.24em] text-taupe uppercase ${sidebarCollapsed ? "lg:hidden" : ""}`}>Administration</span>
        </Link>
        <button type="button" className="rounded-md p-2 text-cocoa/65 hover:bg-cocoa/5 lg:hidden" onClick={() => setMenuOpen(false)} aria-label="Close menu">
          <CloseIcon />
        </button>
        <button
          type="button"
          className="hidden rounded-md p-2 text-cocoa/55 transition hover:bg-cocoa/5 hover:text-cocoa lg:block"
          onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <MenuIcon className="size-[18px]" />
        </button>
      </div>

      <nav aria-label="Admin" className={`flex-1 px-3 ${sidebarCollapsed ? "lg:px-2" : ""}`}>
        <ul className="space-y-1">
          {NAV.filter((item) => !item.ownerOnly || isOwner).map(({ href, label, icon: NavIcon }) => {
            const active = pathname.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  title={sidebarCollapsed ? label : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm transition-colors ${
                    active ? "bg-white text-rose-deep shadow-[inset_2px_0_0_#b98486]" : "text-cocoa/70 hover:bg-white/65 hover:text-cocoa"
                  }`}
                >
                  <NavIcon className={`size-[18px] shrink-0 ${active ? "text-rose-deep" : ""}`} />
                  <span className={sidebarCollapsed ? "lg:hidden" : ""}>{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto space-y-3 border-t border-cocoa/10 px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] text-sm">
        <Link href="/" target="_blank" title={sidebarCollapsed ? "View website" : undefined} className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-cocoa/65 transition hover:bg-white/65 hover:text-cocoa">
          <ExternalIcon className="size-4 shrink-0" /> <span className={sidebarCollapsed ? "lg:hidden" : ""}>View website</span>
        </Link>
        <button
          type="button"
          title={sidebarCollapsed ? "Log out" : undefined}
          disabled={loggingOut}
          onClick={async () => {
            setLoggingOut(true);
            await logout();
          }}
          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-cocoa/65 transition hover:bg-white/65 hover:text-cocoa disabled:opacity-50"
        >
          <LogoutIcon className="size-4 shrink-0" />
          <span className={sidebarCollapsed ? "lg:hidden" : ""}>{loggingOut ? "Logging out…" : "Log out"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className={`min-h-dvh lg:grid ${sidebarCollapsed ? "lg:grid-cols-[76px_1fr]" : "lg:grid-cols-[252px_1fr]"}`}>
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh lg:block">{sidebar}</aside>

      {/* Mobile / tablet sidebar */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" className="absolute inset-0 bg-cocoa-dark/50" aria-label="Close menu" onClick={() => setMenuOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] shadow-xl">{sidebar}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex min-h-[68px] items-center gap-3 border-b border-cocoa/10 bg-ivory/95 px-4 pt-[env(safe-area-inset-top)] sm:px-6 lg:px-10">
          <button
            type="button"
            className="-ml-1 rounded-md p-2 hover:bg-cocoa/5 lg:hidden"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
          >
            <MenuIcon />
          </button>
          <div className="min-w-0">
            <p className="truncate text-[11px] font-medium tracking-[0.12em] text-cocoa/50 uppercase">{SALON.name} <span className="px-1 text-cocoa/30">/</span> {current?.label ?? "Admin"}</p>
            <p className="mt-0.5 truncate font-display text-lg leading-tight">{current?.label ?? "Admin"}</p>
          </div>

          <div className="ml-auto flex items-center gap-3">
            <p className="hidden text-xs text-cocoa/55 xl:block">{today}</p>
            <Link href="/admin/settings" className="flex items-center gap-2.5 rounded-lg py-1 pl-2 transition hover:bg-white sm:pr-2" aria-label="Open admin profile settings">
              <span className="flex size-9 items-center justify-center rounded-full border border-rose/40 bg-cream font-display text-base text-cocoa" aria-hidden="true">
                {admin.name.charAt(0).toUpperCase()}
              </span>
              <span className="hidden text-left leading-tight sm:block">
                <span className="block text-sm font-medium">{admin.name}</span>
                <span className="mt-0.5 block text-[11px] text-cocoa/55">{admin.role === "OWNER" ? "Owner" : "Staff"}</span>
              </span>
            </Link>
          </div>
        </header>

        <main
          id="admin-main"
          className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-7 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-6 sm:py-9 lg:px-10 lg:pb-9"
        >
          {children}
        </main>
      </div>

      <AdminTabBar pathname={pathname} onMore={() => setMenuOpen(true)} />
    </div>
  );
}

/** Bottom tab bar on phones, like a native app. The most-used pages are one tap away; "More" opens the full menu. */
const TAB_ITEMS: { href: string; label: string; icon: ComponentType<SVGProps<SVGSVGElement>> }[] = [
  { href: "/admin/dashboard", label: "Home", icon: DashboardIcon },
  { href: "/admin/appointments", label: "Bookings", icon: CalendarIcon },
  { href: "/admin/customers", label: "Customers", icon: UsersIcon },
  { href: "/admin/gallery", label: "Gallery", icon: ImageIcon },
];

function AdminTabBar({ pathname, onMore }: { pathname: string; onMore: () => void }) {
  const tabClass = (active: boolean) =>
    `flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
      active ? "text-rose-deep" : "text-cocoa/60 active:text-cocoa"
    }`;
  const pillClass = (active: boolean) =>
    `flex h-7 w-14 items-center justify-center rounded-full transition-colors ${active ? "bg-rose/20" : ""}`;

  return (
    <nav
      aria-label="Admin quick navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-cocoa/10 bg-ivory/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_30px_-22px_rgba(89,65,62,0.55)] backdrop-blur-md lg:hidden"
    >
      <ul className="grid grid-cols-5">
        {TAB_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} className={tabClass(active)} aria-current={active ? "page" : undefined}>
                <span className={pillClass(active)}>
                  <Icon className="size-5" />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
        <li>
          <button type="button" className={tabClass(false)} onClick={onMore} aria-label="More pages and log out">
            <span className={pillClass(false)}>
              <MenuIcon className="size-5" />
            </span>
            More
          </button>
        </li>
      </ul>
    </nav>
  );
}
