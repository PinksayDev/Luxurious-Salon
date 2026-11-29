"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authApi } from "@/services/admin-api";
import { ApiError, setCsrfToken } from "@/services/api";
import { useAuth } from "../AuthProvider";
import { ConfirmDialog } from "../ConfirmDialog";
import { useToast } from "../Toast";
import { Button, Card, Field, InlineAlert, PageHeader, TextInput } from "../ui";

/** Same rules as the backend (backend/src/auth/password.ts). */
function passwordProblem(password: string): string | null {
  if (password.length < 12) return "Use at least 12 characters.";
  if (password.length > 200) return "Use at most 200 characters.";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return "Use a mix of letters and numbers.";
  return null;
}

export function SettingsView() {
  const { admin } = useAuth();
  const toast = useToast();
  const router = useRouter();

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [errors, setErrors] = useState<{ current?: string; next?: string; repeat?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmAll, setConfirmAll] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const changePassword = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    const found: typeof errors = {};
    if (!current) found.current = "Please enter your current password.";
    const problem = passwordProblem(next);
    if (problem) found.next = problem;
    else if (next === current) found.next = "Choose a password different from your current one.";
    if (repeat !== next) found.repeat = "The two new passwords don't match.";
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      await authApi.changePassword(current, next);
      setCurrent("");
      setNext("");
      setRepeat("");
      toast("Password changed. Other devices have been signed out.");
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors({ current: err.field("currentPassword"), next: err.field("newPassword") });
        setFormError(err.details ? null : err.message);
      } else {
        setFormError("Your password couldn't be changed. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  const signOutEverywhere = async () => {
    setSigningOut(true);
    try {
      await authApi.logoutEverywhere();
    } catch {
      // leave anyway
    }
    setCsrfToken(null);
    router.replace("/admin/login?loggedOut=1");
  };

  return (
    <>
      <PageHeader title="Settings" description="Your account and login security." />

      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-5 sm:p-6">
          <p className="text-[10px] font-semibold tracking-[0.16em] text-rose-deep uppercase">Profile</p>
          <h2 className="mt-1 font-display text-2xl">Your account</h2>
          <dl className="mt-5 space-y-0 text-sm">
            <div className="border-b border-cocoa/10 py-3 first:pt-0">
              <dt className="text-[10px] font-semibold tracking-[0.14em] text-cocoa/55 uppercase">Name</dt>
              <dd className="mt-1.5 font-medium">{admin.name}</dd>
            </div>
            <div className="border-b border-cocoa/10 py-3">
              <dt className="text-[10px] font-semibold tracking-[0.14em] text-cocoa/55 uppercase">Email</dt>
              <dd className="mt-1.5 break-all font-medium">{admin.email}</dd>
            </div>
            <div className="py-3">
              <dt className="text-[10px] font-semibold tracking-[0.14em] text-cocoa/55 uppercase">Access level</dt>
              <dd className="mt-1.5">{admin.role === "OWNER" ? "Owner — full access" : "Staff — can't delete services or photos"}</dd>
            </div>
          </dl>

          <div className="mt-3 border-t border-cocoa/10 pt-5">
            <h3 className="font-semibold">Sign out everywhere</h3>
            <p className="mt-1 text-sm text-cocoa/65">Ends your login on every phone and computer, including this one. Useful if you used a shared device.</p>
            <Button variant="secondary" className="mt-3" onClick={() => setConfirmAll(true)}>
              Sign out of all devices
            </Button>
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <p className="text-[10px] font-semibold tracking-[0.16em] text-rose-deep uppercase">Security</p>
          <h2 className="mt-1 font-display text-2xl">Change password</h2>
          <p className="mt-1 text-sm text-cocoa/65">At least 12 characters, with letters and numbers. Other devices will be signed out.</p>
          <form onSubmit={changePassword} noValidate className="mt-5 space-y-4">
            {formError && <InlineAlert>{formError}</InlineAlert>}
            <Field label="Current password" htmlFor="pw-current" error={errors.current}>
              <TextInput id="pw-current" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} invalid={!!errors.current} />
            </Field>
            <Field label="New password" htmlFor="pw-new" error={errors.next}>
              <TextInput id="pw-new" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} invalid={!!errors.next} />
            </Field>
            <Field label="Repeat new password" htmlFor="pw-repeat" error={errors.repeat}>
              <TextInput id="pw-repeat" type="password" autoComplete="new-password" value={repeat} onChange={(e) => setRepeat(e.target.value)} invalid={!!errors.repeat} />
            </Field>
            <Button type="submit" loading={saving}>
              Change password
            </Button>
          </form>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmAll}
        title="Sign out of all devices?"
        message="You'll need to log in again on every device, including this one."
        confirmLabel="Sign out everywhere"
        tone="primary"
        busy={signingOut}
        onConfirm={signOutEverywhere}
        onCancel={() => setConfirmAll(false)}
      />
    </>
  );
}
