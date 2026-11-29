"use client";

// Shown if something goes wrong while showing a page, instead of a blank screen.
export default function SiteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="section">
      <div className="container section-head section-head-center">
        <p className="eyebrow">Something went wrong</p>
        <h2>
          Sorry, this page didn't <em>load properly</em>
        </h2>
        <p>Please try again. If it keeps happening, call us and we'll gladly help.</p>
        <button className="btn btn-primary" type="button" onClick={reset}>
          Try again
        </button>
      </div>
    </main>
  );
}
