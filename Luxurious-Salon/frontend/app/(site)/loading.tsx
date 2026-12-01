import { SALON } from "@/lib/salon";

// Shown while a page is loading (useful once content comes from the backend).
export default function Loading() {
  return (
    <main id="main" className="section" aria-busy="true">
      <div className="container section-head section-head-center">
        <p className="eyebrow">{SALON.name}</p>
        <p role="status">Loading…</p>
      </div>
    </main>
  );
}
