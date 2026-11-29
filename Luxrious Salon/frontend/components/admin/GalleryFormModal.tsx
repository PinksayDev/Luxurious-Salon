"use client";

import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { ACCEPTED_IMAGE_TYPES, imageFileProblem } from "@/lib/admin/files";
import { galleryApi } from "@/services/admin-api";
import { ApiError } from "@/services/api";
import type { AdminGalleryImage } from "@/types/admin";
import { UploadIcon } from "./Icons";
import { Modal } from "./Modal";
import { useToast } from "./Toast";
import { Button, Field, InlineAlert, TextArea, TextInput, Toggle } from "./ui";

interface GalleryFormModalProps {
  open: boolean;
  /** The photo being edited, or null to upload a new one. */
  image: AdminGalleryImage | null;
  onClose: () => void;
  onSaved: (image: AdminGalleryImage) => void;
}

export function GalleryFormModal({ open, image, onClose, onSaved }: GalleryFormModalProps) {
  const toast = useToast();
  const [title, setTitle] = useState("");
  const [altText, setAltText] = useState("");
  const [description, setDescription] = useState("");
  const [isVisible, setIsVisible] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ title?: string; altText?: string; file?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle(image?.title ?? "");
    setAltText(image?.altText ?? "");
    setDescription(image?.description ?? "");
    setIsVisible(image?.isVisible ?? true);
    setFile(null);
    setErrors({});
    setFormError(null);
  }, [open, image]);

  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    const found: typeof errors = {};
    if (!title.trim()) found.title = "Please give the photo a short title.";
    if (!altText.trim()) found.altText = "Please describe the photo for visitors who use screen readers.";
    if (!image && !file) found.file = "Please choose a photo to upload.";
    if (file) found.file = imageFileProblem(file) ?? undefined;
    setErrors(found);
    if (found.title || found.altText || found.file) return;

    setSaving(true);
    try {
      let saved: AdminGalleryImage;
      if (image) {
        saved = await galleryApi.update(image.id, { title: title.trim(), altText: altText.trim(), description: description.trim() || null, isVisible });
        if (file) saved = await galleryApi.replaceImage(image.id, file);
      } else {
        saved = await galleryApi.upload(file!, { title: title.trim(), altText: altText.trim(), description: description.trim(), isVisible });
      }
      onSaved(saved);
      toast(image ? "Photo updated." : "Photo added to the gallery.");
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.details) {
        setErrors({ title: err.field("title"), altText: err.field("altText"), file: err.field("image") });
      }
      setFormError(err instanceof ApiError ? err.message : "The photo couldn't be saved.");
    } finally {
      setSaving(false);
    }
  };

  const shown = preview ?? image?.imageUrl ?? null;

  return (
    <Modal
      open={open}
      onClose={saving ? () => {} : onClose}
      title={image ? "Edit photo" : "Add a photo"}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="gallery-form" loading={saving}>
            {image ? "Save changes" : "Upload photo"}
          </Button>
        </>
      }
    >
      <form id="gallery-form" onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-[180px_1fr]">
        {formError && (
          <div className="sm:col-span-2">
            <InlineAlert>{formError}</InlineAlert>
          </div>
        )}

        <div>
          <div className="relative aspect-square overflow-hidden rounded-xl bg-blush">
            {shown ? (
              preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="" className="size-full object-cover" />
              ) : (
                <Image src={shown} alt="" fill sizes="180px" className="object-cover" />
              )
            ) : (
              <span className="flex size-full items-center justify-center text-sm text-cocoa/50">No photo chosen</span>
            )}
          </div>
          <label className="mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-cocoa/25 bg-white px-4 py-2 text-sm font-medium hover:bg-cream/60">
            <UploadIcon className="size-4" />
            {image ? "Replace photo" : file ? "Choose another" : "Choose photo"}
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
          <p className="mt-1 text-center text-xs text-cocoa/60">{file ? file.name : "JPEG, PNG or WebP · max 5 MB"}</p>
          {errors.file && <p className="mt-1 text-center text-sm text-[#a3443f]">{errors.file}</p>}
        </div>

        <div className="space-y-4">
          <Field label="Title" htmlFor="gal-title" error={errors.title} hint="Shown as the caption, e.g. “A warm welcome”">
            <TextInput id="gal-title" value={title} onChange={(e) => setTitle(e.target.value)} invalid={!!errors.title} maxLength={120} />
          </Field>
          <Field label="Photo description" htmlFor="gal-alt" error={errors.altText} hint="Describe what's in the photo — read aloud by screen readers">
            <TextInput id="gal-alt" value={altText} onChange={(e) => setAltText(e.target.value)} invalid={!!errors.altText} maxLength={200} />
          </Field>
          <Field label="Notes" htmlFor="gal-description" optional>
            <TextArea id="gal-description" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} className="min-h-20" />
          </Field>
          <div className="flex items-center justify-between gap-4 rounded-xl bg-cream/60 px-4 py-3">
            <p className="text-sm font-semibold">Show on website</p>
            <Toggle checked={isVisible} onChange={setIsVisible} label="Show on website" />
          </div>
        </div>
      </form>
    </Modal>
  );
}
