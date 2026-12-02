"use client";

import { useEffect, useState } from "react";
import { SALON } from "@/lib/salon";

// Asks phone visitors to add the website to their home screen, so it opens like an app.
// - Android / Chrome / Edge: shows an "Install app" button that opens the browser's own install dialog.
// - iPhone / iPad (Safari has no install button): shows the three steps to add it manually.
// Hidden when already installed, on desktop, or after the visitor dismisses it (remembered for 14 days).

const DISMISS_KEY = "install-prompt-dismissed-at";
const DISMISS_DAYS = 14;
const SHOW_DELAY_MS = 4000;

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type Mode = "android" | "ios" | null;

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isRecentlyDismissed(): boolean {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY));
    return at > 0 && Date.now() - at < DISMISS_DAYS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

export function InstallAppPrompt() {
  const [mode, setMode] = useState<Mode>(null);
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    if (isStandalone() || isRecentlyDismissed()) return;

    const onBeforeInstall = (event: Event) => {
      event.preventDefault(); // keep the browser's mini-banner away; we show our own
      setDeferred(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setMode(null);
      setDeferred(null);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);

    // iOS Safari (not the in-app browsers from Instagram/Facebook, which can't install) gets the manual steps.
    const ua = navigator.userAgent;
    const isIos = /iPhone|iPad|iPod/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);

    const timer = window.setTimeout(() => {
      if (isIos) setMode("ios");
      else if (!isRecentlyDismissed()) setMode((current) => current ?? "android");
    }, SHOW_DELAY_MS);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  // Android only shows the card once the browser says the app can be installed.
  const visible = mode === "ios" || (mode === "android" && deferred !== null);
  if (!visible) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      /* storage blocked: the card simply shows again next time */
    }
    setMode(null);
  };

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    setDeferred(null);
    if (outcome === "accepted") setMode(null);
    else dismiss();
  };

  return (
    <aside className="install-prompt" role="region" aria-label="Install the app">
      <span className="install-prompt-icon" aria-hidden="true">
        <img src="/icons/icon-192.png" alt="" width={44} height={44} />
      </span>
      <div className="install-prompt-text">
        <p className="install-prompt-title">Add {SALON.name} to your home screen</p>
        {mode === "ios" ? (
          <p className="install-prompt-body">
            Tap <strong>Share</strong> <span aria-hidden="true">⎋</span> then <strong>Add to Home Screen</strong> to open us like an app.
          </p>
        ) : (
          <p className="install-prompt-body">Open faster, full-screen, with one tap to book.</p>
        )}
      </div>
      {mode === "android" && (
        <button type="button" className="install-prompt-action" onClick={install}>
          Install
        </button>
      )}
      <button type="button" className="install-prompt-close" onClick={dismiss} aria-label="Not now">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </aside>
  );
}
