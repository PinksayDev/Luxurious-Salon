"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useApiData } from "@/hooks/useApiData";
import { formatDateTime } from "@/lib/admin/format";
import { usersApi } from "@/services/admin-api";
import { ApiError } from "@/services/api";
import type { AdminAccount, AdminRole } from "@/types/admin";
import { useAuth } from "../AuthProvider";
import { ConfirmDialog } from "../ConfirmDialog";
import { EditIcon, PlusIcon, TrashIcon } from "../Icons";
import { Modal } from "../Modal";
import { useToast } from "../Toast";
import { Button, Card, EmptyState, ErrorState, Field, InlineAlert, LoadingState, PageHeader, SelectInput, TextInput, Toggle } from "../ui";

const ROLE_LABELS: Record<AdminRole, string> = { OWNER: "Owner", STAFF: "Staff" };

/** Owner-only page: who can log in to the admin panel. */
export function UsersView() {
  const { isOwner } = useAuth();
  const toast = useToast();
  const { data, error, loading, reload, setData } = useApiData(() => (isOwner ? usersApi.list() : Promise.resolve([])), [isOwner]);
  const [editing, setEditing] = useState<AdminAccount | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<AdminAccount | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  if (!isOwner) {
    return (
      <>
        <PageHeader title="Staff logins" />
        <Card><EmptyState title="Owners only" message="Only the salon owner can manage admin logins." /></Card>
      </>
    );
  }

  const replace = (account: AdminAccount) =>
    setData((list) => (list?.some((a) => a.id === account.id) ? list.map((a) => (a.id === account.id ? account : a)) : [...(list ?? []), account]));

  const toggleActive = async (account: AdminAccount, isActive: boolean) => {
    setBusyId(account.id);
    try {
      replace(await usersApi.update(account.id, { isActive }));
      toast(isActive ? `${account.name} can log in again.` : `${account.name} can no longer log in.`);
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "That didn't work. Please try again.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusyId(deleting.id);
    try {
      await usersApi.remove(deleting.id);
      setData((list) => list?.filter((a) => a.id !== deleting.id));
      toast(`${deleting.name}'s login deleted.`);
      setDeleting(null);
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "The login couldn't be deleted.", "error");
      setDeleting(null);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <PageHeader
        title="Staff logins"
        description="Who can log in to this admin panel. Staff can manage bookings, customers, services, gallery and reviews; only owners can delete things and manage logins."
        actions={
          <Button icon={<PlusIcon className="size-4.5" />} onClick={() => { setEditing(null); setFormOpen(true); }}>
            Add login
          </Button>
        }
      />

      <Card className="overflow-hidden">
        {error && !data && <ErrorState message={error.message} onRetry={reload} />}
        {loading && !data && <LoadingState label="Loading logins…" />}
        {data && data.length === 0 && <EmptyState title="No logins yet" />}
        {data && data.length > 0 && (
          <ul className="divide-y divide-cocoa/10">
            {data.map((account) => (
              <li key={account.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div className="min-w-0">
                  <p className="font-medium">
                    {account.name}
                    {account.isYou && <span className="ml-2 rounded-full bg-cream px-2 py-0.5 text-xs text-cocoa/70">You</span>}
                    <span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${account.role === "OWNER" ? "bg-[#f3dfe0] text-[#8e4650]" : "bg-[#efe9e7] text-[#6f625e]"}`}>
                      {ROLE_LABELS[account.role]}
                    </span>
                  </p>
                  <p className="truncate text-sm text-cocoa/65">{account.email}</p>
                  <p className="text-xs text-cocoa/50">
                    {account.lastLoginAt ? `Last login ${formatDateTime(account.lastLoginAt)}` : "Never logged in"}
                    {account.isProtected && " · Main owner login (managed in the server settings)"}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-xs">
                    <Toggle
                      checked={account.isActive}
                      onChange={(v) => toggleActive(account, v)}
                      disabled={busyId === account.id || account.isYou || account.isProtected}
                      label={`${account.name} can log in`}
                    />
                    <span className="text-cocoa/70">{account.isActive ? "Active" : "Switched off"}</span>
                  </label>
                  {!account.isProtected && (
                    <Button variant="ghost" size="sm" icon={<EditIcon className="size-4" />} onClick={() => { setEditing(account); setFormOpen(true); }} aria-label={`Edit ${account.name}`}>
                      <span className="hidden sm:inline">Edit</span>
                    </Button>
                  )}
                  {!account.isYou && !account.isProtected && (
                    <Button variant="ghost" size="sm" className="text-[#8a3833]" icon={<TrashIcon className="size-4" />} onClick={() => setDeleting(account)} aria-label={`Delete ${account.name}`}>
                      <span className="hidden sm:inline">Delete</span>
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <UserFormModal open={formOpen} account={editing} onClose={() => setFormOpen(false)} onSaved={replace} />

      <ConfirmDialog
        open={!!deleting}
        title={`Delete ${deleting?.name ?? "this login"}?`}
        message="They will be signed out and won't be able to log in again. Tip: you can switch the login off instead."
        confirmLabel="Delete login"
        busy={busyId === deleting?.id}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}

type FormState = { name: string; email: string; role: AdminRole; password: string };

function UserFormModal({ open, account, onClose, onSaved }: { open: boolean; account: AdminAccount | null; onClose: () => void; onSaved: (a: AdminAccount) => void }) {
  const toast = useToast();
  const [form, setForm] = useState<FormState>({ name: "", email: "", role: "STAFF", password: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm({ name: account?.name ?? "", email: account?.email ?? "", role: account?.role ?? "STAFF", password: "" });
    setErrors({});
    setFormError(null);
  }, [open, account]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    const found: typeof errors = {};
    if (form.name.trim().length < 2) found.name = "Please enter a name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) found.email = "Please enter a valid email address.";
    if (!account || form.password) {
      if (form.password.length < 12) found.password = "Use at least 12 characters.";
      else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) found.password = "Use a mix of letters and numbers.";
    }
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      const base = { name: form.name.trim(), email: form.email.trim(), role: form.role };
      const saved = account
        ? await usersApi.update(account.id, { ...base, ...(form.password ? { password: form.password } : {}) })
        : await usersApi.create({ ...base, password: form.password });
      onSaved(saved);
      toast(account ? "Login updated." : `Login added. Share the password with ${saved.name} privately.`);
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.details) {
        setErrors({ name: err.field("name"), email: err.field("email"), role: err.field("role"), password: err.field("password") });
      }
      setFormError(err instanceof ApiError ? err.message : "The login couldn't be saved.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={saving ? () => {} : onClose}
      title={account ? `Edit ${account.name}` : "Add a login"}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="user-form" loading={saving}>
            {account ? "Save changes" : "Add login"}
          </Button>
        </>
      }
    >
      <form id="user-form" onSubmit={onSubmit} noValidate className="grid gap-5">
        {formError && <InlineAlert>{formError}</InlineAlert>}
        <Field label="Name" htmlFor="user-name" error={errors.name}>
          <TextInput id="user-name" value={form.name} onChange={(e) => set("name", e.target.value)} invalid={!!errors.name} maxLength={120} autoComplete="off" />
        </Field>
        <Field label="Email (used to log in)" htmlFor="user-email" error={errors.email}>
          <TextInput id="user-email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} invalid={!!errors.email} autoComplete="off" />
        </Field>
        <Field label="Access" htmlFor="user-role" error={errors.role} hint="Owners can also delete records and manage logins.">
          <SelectInput id="user-role" value={form.role} onChange={(e) => set("role", e.target.value as AdminRole)} disabled={account?.isYou}>
            <option value="STAFF">Staff</option>
            <option value="OWNER">Owner</option>
          </SelectInput>
        </Field>
        <Field
          label={account ? "New password" : "Password"}
          htmlFor="user-password"
          error={errors.password}
          optional={!!account}
          hint={account ? "Leave empty to keep their current password. Setting one signs them out everywhere." : "At least 12 characters, with letters and numbers."}
        >
          <TextInput id="user-password" type="password" value={form.password} onChange={(e) => set("password", e.target.value)} invalid={!!errors.password} autoComplete="new-password" />
        </Field>
      </form>
    </Modal>
  );
}
