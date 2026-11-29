"use client";

import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { ACCEPTED_IMAGE_TYPES, imageFileProblem, imageUrlProblem } from "@/lib/admin/files";
import { servicesApi, type ServiceInput } from "@/services/admin-api";
import { ApiError } from "@/services/api";
import type { AdminService } from "@/types/admin";
import { UploadIcon } from "./Icons";
import { Modal } from "./Modal";
import { useToast } from "./Toast";
import { Button, Field, InlineAlert, TextArea, TextInput, Toggle } from "./ui";

interface ServiceFormModalProps {
  open: boolean;
  /** The service being edited, or null to add a new one. */
  service: AdminService | null;
  onClose: () => void;
  onSaved: (service: AdminService) => void;
}

type FormState = { name: string; category: string; description: string; price: string; duration: string; imageUrl: string; imageAlt: string; isActive: boolean };

const toForm = (s: AdminService | null): FormState => ({
  name: s?.name ?? "",
  category: s?.category ?? "",
  description: s?.description ?? "",
  price: s?.price != null ? String(s.price) : "",
  duration: s?.durationMinutes != null ? String(s.durationMinutes) : "",
  imageUrl: s && !s.hasUploadedImage ? (s.imageUrl ?? "") : "",
  imageAlt: s?.imageAlt ?? "",
  isActive: s?.isActive ?? true,
});

export function ServiceFormModal({ open, service, onClose, onSaved }: ServiceFormModalProps) {
  const toast = useToast();
  const [form, setForm] = useState<FormState>(toForm(service));
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState | "file", string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(toForm(service));
    setFile(null);
    setErrors({});
    setFormError(null);
  }, [open, service]);

  // Show a preview of the chosen file (and free the memory afterwards).
  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const validate = () => {
    const found: typeof errors = {};
    if (form.name.trim().length < 2) found.name = "Please enter a name (at least 2 characters).";
    if (!form.category.trim()) found.category = 'Please enter a category, e.g. "Hair".';
    if (!form.description.trim()) found.description = "Please add a short description.";
    if (form.price && (Number.isNaN(Number(form.price)) || Number(form.price) < 0)) found.price = "Price must be a number, e.g. 1500.";
    if (form.duration && (!Number.isInteger(Number(form.duration)) || Number(form.duration) < 5 || Number(form.duration) > 600)) {
      found.duration = "Duration must be whole minutes between 5 and 600.";
    }
    if (form.imageUrl.trim()) {
      const problem = imageUrlProblem(form.imageUrl.trim());
      if (problem) found.imageUrl = problem;
    }
    if (file) {
      const problem = imageFileProblem(file);
      if (problem) found.file = problem;
    }
    setErrors(found);
    return Object.keys(found).length === 0;
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    if (!validate()) return;

    const input: ServiceInput = {
      name: form.name.trim(),
      category: form.category.trim(),
      description: form.description.trim(),
      price: form.price ? Number(form.price) : null,
      durationMinutes: form.duration ? Number(form.duration) : null,
      imageUrl: form.imageUrl.trim() || null,
      imageAlt: form.imageAlt.trim() || null,
      isActive: form.isActive,
    };

    setSaving(true);
    try {
      // Keep an uploaded photo unless the admin typed a new image address.
      const payload: Partial<ServiceInput> = { ...input };
      if (service?.hasUploadedImage && !input.imageUrl) delete payload.imageUrl;

      let saved = service ? await servicesApi.update(service.id, payload) : await servicesApi.create(input);
      if (file) {
        try {
          saved = await servicesApi.uploadImage(saved.id, file);
        } catch (err) {
          onSaved(saved);
          setErrors({ file: err instanceof ApiError ? err.message : "The photo couldn't be uploaded." });
          setFormError("The service was saved, but the photo wasn't uploaded.");
          setSaving(false);
          return;
        }
      }
      onSaved(saved);
      toast(service ? "Service updated." : "Service added.");
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.details) {
        setErrors({
          name: err.field("name"),
          category: err.field("category"),
          description: err.field("description"),
          price: err.field("price"),
          duration: err.field("durationMinutes"),
          imageUrl: err.field("imageUrl"),
        });
      }
      setFormError(err instanceof ApiError ? err.message : "The service couldn't be saved.");
    } finally {
      setSaving(false);
    }
  };

  const currentImage = preview ?? (form.imageUrl && !imageUrlProblem(form.imageUrl) ? form.imageUrl : service?.imageUrl ?? null);

  return (
    <Modal
      open={open}
      onClose={saving ? () => {} : onClose}
      title={service ? "Edit service" : "Add a service"}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="service-form" loading={saving}>
            {service ? "Save changes" : "Add service"}
          </Button>
        </>
      }
    >
      <form id="service-form" onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
        {formError && (
          <div className="sm:col-span-2">
            <InlineAlert>{formError}</InlineAlert>
          </div>
        )}
        <Field label="Name" htmlFor="svc-name" error={errors.name}>
          <TextInput id="svc-name" value={form.name} onChange={(e) => set("name", e.target.value)} invalid={!!errors.name} maxLength={120} />
        </Field>
        <Field label="Category" htmlFor="svc-category" error={errors.category} hint='Shown above the name, e.g. "Hair"'>
          <TextInput id="svc-category" value={form.category} onChange={(e) => set("category", e.target.value)} invalid={!!errors.category} maxLength={40} />
        </Field>
        <Field label="Description" htmlFor="svc-description" error={errors.description} className="sm:col-span-2">
          <TextArea id="svc-description" value={form.description} onChange={(e) => set("description", e.target.value)} invalid={!!errors.description} maxLength={500} />
        </Field>
        <Field label="Price (₹)" htmlFor="svc-price" error={errors.price} optional hint="For your records — not shown on the website">
          <TextInput id="svc-price" inputMode="decimal" value={form.price} onChange={(e) => set("price", e.target.value)} invalid={!!errors.price} placeholder="e.g. 1500" />
        </Field>
        <Field label="Duration (minutes)" htmlFor="svc-duration" error={errors.duration} optional>
          <TextInput id="svc-duration" inputMode="numeric" value={form.duration} onChange={(e) => set("duration", e.target.value)} invalid={!!errors.duration} placeholder="e.g. 60" />
        </Field>

        <div className="sm:col-span-2">
          <p className="text-sm font-semibold">Photo</p>
          <div className="mt-2 flex flex-col gap-4 sm:flex-row">
            <div className="relative aspect-[4/5] w-32 shrink-0 overflow-hidden rounded-xl bg-blush">
              {currentImage ? (
                preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={preview} alt="" className="size-full object-cover" />
                ) : (
                  <Image src={currentImage} alt="" fill sizes="128px" className="object-cover" />
                )
              ) : (
                <span className="flex size-full items-center justify-center text-xs text-cocoa/50">No photo</span>
              )}
            </div>
            <div className="flex-1 space-y-3">
              <div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-cocoa/25 bg-white px-4 py-2 text-sm font-medium hover:bg-cream/60">
                  <UploadIcon className="size-4" />
                  {file ? "Choose a different photo" : "Upload a photo"}
                  <input
                    type="file"
                    accept={ACCEPTED_IMAGE_TYPES}
                    className="sr-only"
                    onChange={(e) => {
                      const chosen = e.target.files?.[0] ?? null;
                      setFile(chosen);
                      setErrors((er) => ({ ...er, file: chosen ? (imageFileProblem(chosen) ?? undefined) : undefined }));
                    }}
                  />
                </label>
                <p className="mt-1 text-xs text-cocoa/60">{file ? file.name : "JPEG, PNG or WebP, up to 5 MB."}</p>
                {errors.file && <p className="mt-1 text-sm text-[#a3443f]">{errors.file}</p>}
              </div>
              <Field label="…or image address" htmlFor="svc-image-url" error={errors.imageUrl} optional>
                <TextInput id="svc-image-url" value={form.imageUrl} onChange={(e) => set("imageUrl", e.target.value)} invalid={!!errors.imageUrl} placeholder="https://images.unsplash.com/…" />
              </Field>
            </div>
          </div>
        </div>
        <Field label="Photo description" htmlFor="svc-image-alt" optional hint="Read aloud to visitors using screen readers" className="sm:col-span-2">
          <TextInput id="svc-image-alt" value={form.imageAlt} onChange={(e) => set("imageAlt", e.target.value)} maxLength={200} />
        </Field>

        <div className="flex items-center justify-between gap-4 rounded-xl bg-cream/60 px-4 py-3 sm:col-span-2">
          <div>
            <p id="svc-active-label" className="text-sm font-semibold">
              Show on website
            </p>
            <p className="text-xs text-cocoa/60">Hidden services stay saved but don't appear on the site or in the booking form.</p>
          </div>
          <Toggle checked={form.isActive} onChange={(v) => set("isActive", v)} label="Show on website" />
        </div>
      </form>
    </Modal>
  );
}
