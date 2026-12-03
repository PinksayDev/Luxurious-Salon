"use client";

import { useEffect, useState, type FormEvent } from "react";
import { customersApi } from "@/services/admin-api";
import { ApiError } from "@/services/api";
import type { CustomerDetail } from "@/types/admin";
import { Modal } from "./Modal";
import { useToast } from "./Toast";
import { Button, Field, InlineAlert, TextArea, TextInput } from "./ui";

type FormState = { name: string; phone: string; email: string; notes: string };

const toForm = (c: CustomerDetail | null): FormState => ({
  name: c?.name ?? "",
  phone: c?.phone ?? "",
  email: c?.email ?? "",
  notes: c?.notes ?? "",
});

/** Add a guest, or edit a guest's name, phone, email and private notes. */
export function CustomerFormModal({
  open,
  customer,
  onClose,
  onSaved,
}: {
  open: boolean;
  customer: CustomerDetail | null;
  onClose: () => void;
  onSaved: (customer: CustomerDetail) => void;
}) {
  const toast = useToast();
  const [form, setForm] = useState<FormState>(toForm(customer));
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(toForm(customer));
    setErrors({});
    setFormError(null);
  }, [open, customer]);

  const set = <K extends keyof FormState>(key: K, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    const found: typeof errors = {};
    if (form.name.trim().length < 2) found.name = "Please enter the guest's name.";
    if (!/^[+\d\s().-]{7,25}$/.test(form.phone.trim())) found.phone = "Please enter a valid phone number.";
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) found.email = "Please enter a valid email address.";
    setErrors(found);
    if (Object.keys(found).length) return;

    const input = { name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim() || null, notes: form.notes.trim() || null };
    setSaving(true);
    try {
      const saved = customer ? await customersApi.update(customer.id, input) : await customersApi.create(input);
      onSaved(saved);
      toast(customer ? "Customer updated." : "Customer added.");
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.details) {
        setErrors({ name: err.field("name"), phone: err.field("phone"), email: err.field("email"), notes: err.field("notes") });
      }
      setFormError(err instanceof ApiError ? err.message : "The customer couldn't be saved.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={saving ? () => {} : onClose}
      title={customer ? "Edit customer" : "Add a customer"}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="customer-form" loading={saving}>
            {customer ? "Save changes" : "Add customer"}
          </Button>
        </>
      }
    >
      <form id="customer-form" onSubmit={onSubmit} noValidate className="grid gap-5">
        {formError && <InlineAlert>{formError}</InlineAlert>}
        <Field label="Name" htmlFor="cust-name" error={errors.name}>
          <TextInput id="cust-name" value={form.name} onChange={(e) => set("name", e.target.value)} invalid={!!errors.name} maxLength={120} autoComplete="off" />
        </Field>
        <Field label="Phone" htmlFor="cust-phone" error={errors.phone} hint="Each guest has their own phone number.">
          <TextInput id="cust-phone" type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} invalid={!!errors.phone} placeholder="+91 98765 43210" autoComplete="off" />
        </Field>
        <Field label="Email" htmlFor="cust-email" error={errors.email} optional>
          <TextInput id="cust-email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} invalid={!!errors.email} autoComplete="off" />
        </Field>
        <Field label="Private notes (only admins see this)" htmlFor="cust-notes" error={errors.notes} optional>
          <TextArea id="cust-notes" value={form.notes} onChange={(e) => set("notes", e.target.value)} maxLength={1000} placeholder="e.g. Sensitive skin, prefers evening slots" />
        </Field>
      </form>
    </Modal>
  );
}
