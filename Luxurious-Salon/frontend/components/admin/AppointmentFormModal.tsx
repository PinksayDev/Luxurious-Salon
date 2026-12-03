"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useApiData } from "@/hooks/useApiData";
import { TIME_SLOTS } from "@/lib/content";
import { STATUS_LABELS } from "@/lib/admin/format";
import { appointmentsApi, servicesApi } from "@/services/admin-api";
import { ApiError } from "@/services/api";
import type { Appointment, AppointmentStatus } from "@/types/admin";
import { Modal } from "./Modal";
import { useToast } from "./Toast";
import { Button, Field, InlineAlert, SelectInput, TextArea, TextInput } from "./ui";

interface AppointmentFormModalProps {
  open: boolean;
  /** The appointment being edited, or null to add a new one. */
  appointment: Appointment | null;
  onClose: () => void;
  onSaved: (appointment: Appointment) => void;
}

type FormState = {
  name: string;
  phone: string;
  email: string;
  serviceId: string;
  date: string;
  time: string;
  status: AppointmentStatus;
  notes: string;
  adminNote: string;
};

const todayText = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

const toForm = (a: Appointment | null): FormState => ({
  name: a?.customer?.name ?? "",
  phone: a?.customer?.phone ?? "",
  email: a?.customer?.email ?? "",
  serviceId: a?.serviceId ?? "",
  date: a?.preferredDate ?? todayText(),
  time: a?.preferredTime ?? TIME_SLOTS[0],
  status: "CONFIRMED",
  notes: a?.notes ?? "",
  adminNote: a?.adminNote ?? "",
});

/** Add a booking taken by phone or for a walk-in, or change an existing booking's details. */
export function AppointmentFormModal({ open, appointment, onClose, onSaved }: AppointmentFormModalProps) {
  const toast = useToast();
  const isEdit = !!appointment;
  const [form, setForm] = useState<FormState>(toForm(appointment));
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const { data: services } = useApiData(() => (open ? servicesApi.list() : Promise.resolve(undefined)), [open]);

  useEffect(() => {
    if (!open) return;
    setForm(toForm(appointment));
    setErrors({});
    setFormError(null);
  }, [open, appointment]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const validate = () => {
    const found: typeof errors = {};
    if (!isEdit) {
      if (form.name.trim().length < 2) found.name = "Please enter the guest's name.";
      if (!/^[+\d\s().-]{7,25}$/.test(form.phone.trim())) found.phone = "Please enter a valid phone number.";
      if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) found.email = "Please enter a valid email address.";
    }
    if (!form.serviceId) found.serviceId = "Please choose a service.";
    if (!form.date) found.date = "Please choose a date.";
    if (!form.time.trim()) found.time = "Please enter a time.";
    setErrors(found);
    return Object.keys(found).length === 0;
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    if (!validate()) return;
    setSaving(true);
    try {
      const saved = isEdit
        ? await appointmentsApi.update(appointment.id, {
            serviceId: form.serviceId,
            date: form.date,
            time: form.time.trim(),
            notes: form.notes.trim() || null,
            adminNote: form.adminNote.trim() || null,
          })
        : await appointmentsApi.create({
            name: form.name.trim(),
            phone: form.phone.trim(),
            email: form.email.trim() || null,
            serviceId: form.serviceId,
            date: form.date,
            time: form.time.trim(),
            status: form.status,
            ...(form.notes.trim() ? { notes: form.notes.trim() } : {}),
            ...(form.adminNote.trim() ? { adminNote: form.adminNote.trim() } : {}),
          });
      onSaved(saved);
      toast(isEdit ? "Appointment updated." : "Appointment added.");
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.details) {
        setErrors({
          name: err.field("name"),
          phone: err.field("phone"),
          email: err.field("email"),
          serviceId: err.field("serviceId"),
          date: err.field("date"),
          time: err.field("time"),
          notes: err.field("notes"),
          adminNote: err.field("adminNote"),
        });
      }
      setFormError(err instanceof ApiError ? err.message : "The appointment couldn't be saved.");
    } finally {
      setSaving(false);
    }
  };

  // Keep a booking's current service selectable even if it has since been hidden or deleted.
  const serviceOptions = services ?? [];
  const missingCurrent = isEdit && appointment.serviceId && !serviceOptions.some((s) => s.id === appointment.serviceId);

  return (
    <Modal
      open={open}
      onClose={saving ? () => {} : onClose}
      title={isEdit ? "Edit appointment" : "Add an appointment"}
      description={isEdit ? `${appointment.customer?.name ?? "Guest"} — to change their contact details, edit them on the Customers page.` : "For bookings taken by phone, WhatsApp or walk-in. Existing guests are matched by phone number."}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="appointment-form" loading={saving}>
            {isEdit ? "Save changes" : "Add appointment"}
          </Button>
        </>
      }
    >
      <form id="appointment-form" onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
        {formError && (
          <div className="sm:col-span-2">
            <InlineAlert>{formError}</InlineAlert>
          </div>
        )}

        {!isEdit && (
          <>
            <Field label="Guest name" htmlFor="appt-name" error={errors.name}>
              <TextInput id="appt-name" value={form.name} onChange={(e) => set("name", e.target.value)} invalid={!!errors.name} maxLength={120} autoComplete="off" />
            </Field>
            <Field label="Phone" htmlFor="appt-phone" error={errors.phone}>
              <TextInput id="appt-phone" type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} invalid={!!errors.phone} placeholder="+91 98765 43210" autoComplete="off" />
            </Field>
            <Field label="Email" htmlFor="appt-email" error={errors.email} optional className="sm:col-span-2">
              <TextInput id="appt-email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} invalid={!!errors.email} autoComplete="off" />
            </Field>
          </>
        )}

        <Field label="Service" htmlFor="appt-service" error={errors.serviceId} className="sm:col-span-2">
          <SelectInput id="appt-service" value={form.serviceId} onChange={(e) => set("serviceId", e.target.value)} invalid={!!errors.serviceId}>
            <option value="">{services ? "Choose a service" : "Loading services…"}</option>
            {missingCurrent && <option value={appointment.serviceId!}>{appointment.serviceName} (no longer offered)</option>}
            {serviceOptions.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name}
                {service.isActive ? "" : " (hidden)"}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field label="Date" htmlFor="appt-date" error={errors.date}>
          <TextInput id="appt-date" type="date" value={form.date} onChange={(e) => set("date", e.target.value)} invalid={!!errors.date} />
        </Field>
        <Field label="Time" htmlFor="appt-time" error={errors.time} hint="Pick a slot or type an exact time, e.g. 4:30 pm">
          <TextInput id="appt-time" list="appt-time-slots" value={form.time} onChange={(e) => set("time", e.target.value)} invalid={!!errors.time} maxLength={60} />
          <datalist id="appt-time-slots">
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot} />
            ))}
          </datalist>
        </Field>

        {!isEdit && (
          <Field label="Status" htmlFor="appt-status" className="sm:col-span-2" hint="Bookings you take yourself are usually already confirmed.">
            <SelectInput id="appt-status" value={form.status} onChange={(e) => set("status", e.target.value as AppointmentStatus)}>
              {(["CONFIRMED", "PENDING", "COMPLETED"] as const).map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </SelectInput>
          </Field>
        )}

        <Field label="Guest's message" htmlFor="appt-notes" error={errors.notes} optional className="sm:col-span-2">
          <TextArea id="appt-notes" value={form.notes} onChange={(e) => set("notes", e.target.value)} maxLength={1000} />
        </Field>
        <Field label="Private note (only admins see this)" htmlFor="appt-admin-note" error={errors.adminNote} optional className="sm:col-span-2">
          <TextArea id="appt-admin-note" value={form.adminNote} onChange={(e) => set("adminNote", e.target.value)} maxLength={1000} placeholder="e.g. Prefers stylist Meera" />
        </Field>
      </form>
    </Modal>
  );
}
