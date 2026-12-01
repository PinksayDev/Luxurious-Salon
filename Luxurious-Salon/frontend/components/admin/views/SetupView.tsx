"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { SALON } from "@/lib/salon";
import { authApi } from "@/services/admin-api";
import { ApiError } from "@/services/api";
import { EyeIcon, EyeOffIcon } from "../Icons";
import { Button, Field, InlineAlert, TextInput } from "../ui";

type SetupState = "checking" | "available" | "configured" | "unavailable" | "created";

export function SetupView() {
  const [setupState, setSetupState] = useState<SetupState>("checking");
  const [statusError, setStatusError] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; email?: string; password?: string; confirmation?: string }>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    authApi
      .setupStatus()
      .then(({ available }) => {
        if (active) setSetupState(available ? "available" : "configured");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setSetupState("unavailable");
        setStatusError(error instanceof ApiError ? error.message : "Could not check account setup. Please try again.");
      });
    return () => {
      active = false;
    };
  }, []);

  const checkSetup = async () => {
    setSetupState("checking");
    setStatusError("");
    try {
      const { available } = await authApi.setupStatus();
      setSetupState(available ? "available" : "configured");
    } catch (error) {
      setSetupState("unavailable");
      setStatusError(error instanceof ApiError ? error.message : "Could not check account setup. Please try again.");
    }
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    const errors: typeof fieldErrors = {};
    if (name.trim().length < 2 || name.trim().length > 120) errors.name = "Enter a name between 2 and 120 characters.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = "Please enter a valid email address.";
    if (password.length < 12 || password.length > 200 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      errors.password = "Use 12–200 characters with at least one letter and one number.";
    }
    if (confirmation !== password) errors.confirmation = "The passwords do not match.";
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;

    setSubmitting(true);
    try {
      await authApi.setup(name.trim(), email.trim().toLowerCase(), password);
      setPassword("");
      setConfirmation("");
      setSetupState("created");
      window.setTimeout(() => window.location.assign("/admin/login?setup=success"), 1600);
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setSetupState("configured");
        setFormError("Admin account is already configured. Please log in.");
      } else {
        if (error instanceof ApiError && error.details) {
          setFieldErrors((current) => ({
            ...current,
            ...(error.details?.name?.[0] ? { name: error.details.name[0] } : {}),
            ...(error.details?.email?.[0] ? { email: error.details.email[0] } : {}),
            ...(error.details?.password?.[0] ? { password: error.details.password[0] } : {}),
          }));
        }
        setFormError(error instanceof ApiError ? error.message : "Could not create the admin account. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-cream px-4 py-10 text-cocoa">
      <section className="w-full max-w-lg rounded-3xl border border-cocoa/10 bg-white p-6 shadow-[0_24px_70px_-35px_rgba(89,65,62,0.35)] sm:p-9">
        <Link href="/" className="font-display text-2xl">
          {SALON.brandLead} <em className="text-rose">{SALON.brandAccent}</em>
        </Link>
        <p className="mt-7 text-xs font-semibold tracking-[0.22em] text-taupe uppercase">Secure first-time setup</p>
        <h1 className="mt-2 font-display text-4xl">Create your admin account</h1>
        <p className="mt-2 text-sm text-cocoa/70">This one-time setup is available only before the first admin account is created.</p>

        {setupState === "checking" && <p className="mt-6 text-sm text-cocoa/65">Checking setup availability…</p>}

        {setupState === "unavailable" && (
          <div className="mt-6 space-y-4">
            <InlineAlert>{statusError}</InlineAlert>
            <Button variant="secondary" onClick={checkSetup}>Try again</Button>
          </div>
        )}

        {setupState === "configured" && (
          <div className="mt-6 space-y-4">
            <InlineAlert tone="info">Admin account is already configured. Please log in.</InlineAlert>
            <Link href="/admin/login" className="inline-flex rounded-full bg-cocoa px-5 py-3 text-sm font-semibold text-cream hover:bg-cocoa-dark">
              Go to admin login
            </Link>
          </div>
        )}

        {setupState === "created" && (
          <div className="mt-6">
            <InlineAlert tone="info">Admin account created successfully. Redirecting you to login…</InlineAlert>
          </div>
        )}

        {setupState === "available" && (
          <form onSubmit={onSubmit} noValidate className="mt-7 space-y-4">
            {formError && <InlineAlert>{formError}</InlineAlert>}
            <Field label="Admin name" htmlFor="setup-name" error={fieldErrors.name}>
              <TextInput id="setup-name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} invalid={!!fieldErrors.name} />
            </Field>
            <Field label="Admin email" htmlFor="setup-email" error={fieldErrors.email}>
              <TextInput id="setup-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} invalid={!!fieldErrors.email} />
            </Field>
            <Field label="Password" htmlFor="setup-password" error={fieldErrors.password}>
              <div className="relative">
                <TextInput
                  id="setup-password"
                  type={showPasswords ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  invalid={!!fieldErrors.password}
                  className="pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords((visible) => !visible)}
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-cocoa/60 hover:text-cocoa"
                  aria-label={showPasswords ? "Hide passwords" : "Show passwords"}
                >
                  {showPasswords ? <EyeOffIcon className="size-5" /> : <EyeIcon className="size-5" />}
                </button>
              </div>
            </Field>
            <Field label="Confirm password" htmlFor="setup-confirmation" error={fieldErrors.confirmation}>
              <TextInput
                id="setup-confirmation"
                type={showPasswords ? "text" : "password"}
                autoComplete="new-password"
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
                invalid={!!fieldErrors.confirmation}
              />
            </Field>
            <p className="text-xs leading-relaxed text-cocoa/60">Use 12–200 characters, including at least one letter and one number. Your password is stored as a secure Argon2 hash.</p>
            <Button type="submit" className="w-full" loading={submitting} disabled={submitting}>
              {submitting ? "Creating account…" : "Create Admin Account"}
            </Button>
          </form>
        )}

        <p className="mt-7 border-t border-cocoa/10 pt-5 text-sm text-cocoa/65">
          Already have an account?{" "}
          <Link href="/admin/login" className="font-semibold text-rose-deep underline-offset-4 hover:underline">Log in</Link>
        </p>
      </section>
    </main>
  );
}
