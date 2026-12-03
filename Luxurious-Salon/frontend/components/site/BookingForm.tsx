"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FocusEvent, type FormEvent } from "react";
import { useBooking } from "@/components/site/BookingProvider";
import { useInView } from "@/hooks/useInView";
import { SALON } from "@/lib/salon";
import {
  EMPTY_BOOKING,
  FIELD_ORDER,
  todayInSalonTimeZone,
  validateBooking,
  validateField,
  type BookingErrors,
  type BookingField,
  type BookingValues,
} from "@/lib/booking-validation";
import { api, ApiError } from "@/services/api";

type FormStatus = { kind: "success" | "error"; text: string } | null;

interface BookingFormProps {
  serviceOptions: { id: string; name: string }[];
  timeSlots: readonly string[];
}

const fieldId = (field: BookingField) => `guest-${field}`;

// The service lives in the shared booking state, so the form keeps every other field here.
type OtherValues = Omit<BookingValues, "service">;
const emptyOtherValues = (): OtherValues => {
  const { service: _service, ...rest } = EMPTY_BOOKING;
  return rest;
};

export function BookingForm({ serviceOptions, timeSlots }: BookingFormProps) {
  const { service, setService } = useBooking();
  const [values, setValues] = useState<OtherValues>(emptyOtherValues);
  const [errors, setErrors] = useState<BookingErrors>({});
  const [status, setStatus] = useState<FormStatus>(null);
  const [minDate, setMinDate] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  // A ref (not just state) so a fast double-click can't start a second request before re-render.
  const submittingRef = useRef(false);
  const honeypotRef = useRef<HTMLInputElement>(null);

  const formRef = useRef<HTMLFormElement>(null);
  const visible = useInView(formRef);

  const allValues: BookingValues = { ...values, service };

  // Earliest selectable date = today in the salon's timezone (set after loading, in the browser).
  useEffect(() => setMinDate(todayInSalonTimeZone()), []);

  // A "Book this service" link filled in the service — clear any old service error.
  useEffect(() => {
    if (service) setErrors((current) => (current.service ? { ...current, service: undefined } : current));
  }, [service]);

  // Links name services by text; match them to the dropdown even if the capitalisation differs
  // (e.g. "hair styling" → "Hair Styling"), so a renamed service in the admin panel doesn't leave it blank.
  useEffect(() => {
    if (!service || serviceOptions.some((option) => option.name === service)) return;
    const match = serviceOptions.find((option) => option.name.toLowerCase() === service.toLowerCase());
    if (match) setService(match.name);
  }, [service, serviceOptions, setService]);

  const updateField = (field: BookingField, value: string) => {
    if (field === "service") setService(value);
    else setValues((current) => ({ ...current, [field]: value }));
    // Once a field shows an error, re-check it as the visitor types.
    if (errors[field]) setErrors((current) => ({ ...current, [field]: validateField(field, value) || undefined }));
  };

  const onChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    updateField(event.target.name as BookingField, event.target.value);

  // Check a field when the visitor leaves it (only if they typed something).
  const onBlur = (event: FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    const field = event.target.name as BookingField;
    if (!event.target.value.trim()) return;
    setErrors((current) => ({ ...current, [field]: validateField(field, event.target.value) || undefined }));
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;
    const found = validateBooking(allValues);
    setErrors(found);

    const firstInvalid = FIELD_ORDER.find((field) => found[field]);
    if (firstInvalid) {
      setStatus({ kind: "error", text: "Please check the highlighted fields and try again." });
      document.getElementById(fieldId(firstInvalid))?.focus();
      return;
    }

    void submitBooking();
  };

  const submitBooking = async () => {
    const selected = serviceOptions.find((option) => option.name === allValues.service);
    if (!selected?.id) {
      setStatus({ kind: "error", text: `The booking service is temporarily unavailable. Please call us on ${SALON.phoneDisplay} to book.` });
      return;
    }

    setStatus(null);
    submittingRef.current = true;
    setSubmitting(true);
    try {
      await api<{ id: string }>("/appointments", {
        method: "POST",
        body: {
          name: allValues.name,
          phone: allValues.phone,
          email: allValues.email || undefined,
          serviceId: selected.id,
          date: allValues.date,
          time: allValues.time,
          notes: allValues.notes || undefined,
          website: honeypotRef.current?.value || undefined,
        },
      });
      const firstName = allValues.name.trim().split(" ")[0];
      setStatus({
        kind: "success",
        text: `Thank you, ${firstName}. Your appointment request for ${allValues.service} has been sent. We'll call or message you to confirm.`,
      });
      setValues(emptyOtherValues());
      setService("");
      setErrors({});
    } catch (error) {
      if (error instanceof ApiError && error.details) {
        setErrors(
          Object.fromEntries(
            Object.entries(error.details).map(([field, messages]) => [
              field === "serviceId" ? "service" : field,
              messages[0],
            ]),
          ),
        );
      }
      setStatus({
        kind: "error",
        text: error instanceof ApiError ? error.message : "Couldn't send your request. Please try again.",
      });
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  // Props shared by every field: id, name, value, error wiring.
  const fieldProps = (field: BookingField) => ({
    id: fieldId(field),
    name: field,
    value: allValues[field],
    onChange,
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": field === "notes" ? undefined : `${fieldId(field)}-error`,
  });

  const errorText = (field: BookingField) => (
    <p className="field-error" id={`${fieldId(field)}-error`}>
      {errors[field] ?? ""}
    </p>
  );

  return (
    <form
      ref={formRef}
      className={`booking-form${visible ? " is-visible" : ""}`}
      id="appointment-form"
      noValidate
      data-reveal=""
      onSubmit={onSubmit}
    >
      <div className="form-grid">
        <div className="field">
          <label htmlFor={fieldId("name")}>
            Full name <span aria-hidden="true">*</span>
          </label>
          <input type="text" autoComplete="name" required onBlur={onBlur} {...fieldProps("name")} />
          {errorText("name")}
        </div>
        <div className="field">
          <label htmlFor={fieldId("phone")}>
            Phone number <span aria-hidden="true">*</span>
          </label>
          <input type="tel" autoComplete="tel" inputMode="tel" required onBlur={onBlur} {...fieldProps("phone")} />
          {errorText("phone")}
        </div>
        <div className="field field-full">
          <label htmlFor={fieldId("email")}>
            Email <span className="optional">(optional)</span>
          </label>
          <input type="email" autoComplete="email" onBlur={onBlur} {...fieldProps("email")} />
          {errorText("email")}
        </div>
        <div className="field field-full">
          <label htmlFor={fieldId("service")}>
            Service <span aria-hidden="true">*</span>
          </label>
          <select required onBlur={onBlur} {...fieldProps("service")}>
            <option value="">Select a service</option>
            {serviceOptions.map((option) => (
              <option key={option.id || option.name} value={option.name}>{option.name}</option>
            ))}
          </select>
          {errorText("service")}
        </div>
        <div className="field">
          <label htmlFor={fieldId("date")}>
            Preferred date <span aria-hidden="true">*</span>
          </label>
          <input type="date" required min={minDate} onBlur={onBlur} {...fieldProps("date")} />
          {errorText("date")}
        </div>
        <div className="field">
          <label htmlFor={fieldId("time")}>
            Preferred time <span aria-hidden="true">*</span>
          </label>
          <select required onBlur={onBlur} {...fieldProps("time")}>
            <option value="">Select a time</option>
            {timeSlots.map((slot) => (
              <option key={slot}>{slot}</option>
            ))}
          </select>
          {errorText("time")}
        </div>
        <div className="field field-full">
          <label htmlFor={fieldId("notes")}>
            Anything we should know? <span className="optional">(optional)</span>
          </label>
          <textarea rows={3} {...fieldProps("notes")}></textarea>
        </div>
      </div>

      {/* Spam trap: hidden from people (and screen readers); automated spam bots fill it in. */}
      <div className="hp-field" aria-hidden="true">
        <label htmlFor="booking-website">Leave this empty</label>
        <input id="booking-website" name="website" type="text" tabIndex={-1} autoComplete="off" ref={honeypotRef} />
      </div>

      <button className="btn btn-primary btn-block" type="submit" disabled={submitting} aria-busy={submitting}>
        {submitting ? "Sending your request…" : "Book Appointment"}
      </button>
      <p className={`form-status${status?.kind === "error" ? " is-error" : ""}`} role="status" aria-live="polite">
        {status?.text ?? ""}
      </p>
      <p className="form-note">
        Fields marked * are required.
      </p>
    </form>
  );
}
