"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { SALON } from "@/lib/salon";
import { authApi } from "@/services/admin-api";
import { ApiError, setCsrfToken } from "@/services/api";
import { EyeIcon, EyeOffIcon } from "../Icons";
import { Button, Field, InlineAlert, TextInput } from "../ui";

/** Only return to pages inside the admin panel (prevents redirecting to other websites). */
function safeNext(next: string | null): string {
  if (next && next.startsWith("/admin/") && !next.startsWith("//") && !next.startsWith("/admin/login")) return next;
  return "/admin/dashboard";
}

export function LoginView() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  // Already logged in? Skip straight to the panel.
  useEffect(() => {
    authApi
      .me()
      .then(() => router.replace(next))
      .catch(() => {});
  }, [router, next]);

  const notice = params.get("setup") === "success"
    ? "Admin account created successfully. You can now log in."
    : params.get("loggedOut")
      ? "You've been logged out."
      : params.get("expired")
        ? "Your session has ended. Please log in again."
        : null;

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const errors: typeof fieldErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = "Please enter a valid email address.";
    if (!password) errors.password = "Please enter your password.";
    setFieldErrors(errors);
    setError(null);
    if (Object.keys(errors).length) return;

    setSubmitting(true);
    try {
      const session = await authApi.login(email.trim(), password, rememberMe);
      setCsrfToken(session.csrfToken);
      router.replace(next);
    } catch (err) {
      setPassword("");
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      {/* Brand panel (desktop) */}
      <div className="relative hidden overflow-hidden bg-cocoa lg:block">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{ backgroundImage: "url(https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1400&q=70)" }}
          aria-hidden="true"
        />
        <div className="relative flex h-full flex-col justify-between p-12 text-cream">
          <p className="font-display text-3xl">
            {SALON.brandLead} <em className="text-blush">{SALON.brandAccent}</em>
          </p>
          <div>
            <p className="font-display text-5xl leading-tight">
              Your salon,
              <br />
              <em className="text-blush">beautifully organised.</em>
            </p>
            <p className="mt-4 max-w-sm text-cream/80">Appointments, services, gallery and guests — all in one calm place.</p>
          </div>
        </div>
      </div>

      {/* Login form */}
      <div className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-sm">
          <p className="font-display text-2xl lg:hidden">
            {SALON.brandLead} <em className="text-rose">{SALON.brandAccent}</em>
          </p>
          <p className="mt-8 text-xs font-semibold tracking-[0.24em] text-taupe uppercase lg:mt-0">Admin Panel</p>
          <h1 className="mt-2 font-display text-4xl">Welcome back</h1>
          <p className="mt-2 text-cocoa/70">Log in to manage your salon.</p>

          <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
            {notice && !error && <InlineAlert tone="info">{notice}</InlineAlert>}
            {error && <InlineAlert>{error}</InlineAlert>}

            <Field label="Email" htmlFor="email" error={fieldErrors.email}>
              <TextInput
                id="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                invalid={!!fieldErrors.email}
                aria-describedby={fieldErrors.email ? "email-error" : undefined}
                autoFocus
              />
            </Field>

            <Field label="Password" htmlFor="password" error={fieldErrors.password}>
              <div className="relative">
                <TextInput
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  invalid={!!fieldErrors.password}
                  aria-describedby={fieldErrors.password ? "password-error" : undefined}
                  className="pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-cocoa/60 hover:text-cocoa"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOffIcon className="size-5" /> : <EyeIcon className="size-5" />}
                </button>
              </div>
            </Field>

            <label className="flex items-center gap-2 text-sm text-cocoa/75">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
                className="size-4 accent-[var(--color-rose-deep)]"
              />
              Keep me signed in for 30 days
            </label>

            <Button type="submit" className="w-full" loading={submitting}>
              {submitting ? "Logging in…" : "Log in"}
            </Button>
          </form>

          <p className="mt-8 text-sm text-cocoa/60">
            Forgot your password? Reset it from the computer that manages the site with{" "}
            <code className="rounded bg-blush/60 px-1.5 py-0.5 text-[13px]">npm run seed:admin</code>.
          </p>
          <p className="mt-3 text-sm text-cocoa/60">
            Setting up the first admin?{" "}
            <Link href="/admin/setup" className="font-semibold text-rose-deep underline-offset-4 hover:underline">
              Create the admin account
            </Link>
          </p>
          <Link href="/" className="mt-6 inline-block text-sm font-medium text-cocoa/70 underline-offset-4 hover:text-cocoa hover:underline">
            ← Back to the website
          </Link>
        </div>
      </div>
    </div>
  );
}
