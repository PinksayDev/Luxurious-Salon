"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useApiData } from "@/hooks/useApiData";
import { formatDate } from "@/lib/admin/format";
import { reviewsApi, type ReviewInput } from "@/services/admin-api";
import { ApiError } from "@/services/api";
import type { AdminReview, ReviewSettings } from "@/types/admin";
import { useAuth } from "../AuthProvider";
import { ConfirmDialog } from "../ConfirmDialog";
import { ChevronLeftIcon, ChevronRightIcon, EditIcon, PlusIcon, TrashIcon } from "../Icons";
import { Modal } from "../Modal";
import { useToast } from "../Toast";
import { Button, Card, EmptyState, ErrorState, Field, InlineAlert, LoadingState, PageHeader, SelectInput, TextArea, TextInput, Toggle } from "../ui";

function Stars({ rating }: { rating: number }) {
  return (
    <span className="text-[15px] tracking-tight" role="img" aria-label={`${rating} out of 5 stars`}>
      <span className="text-[#fbbc04]">{"★".repeat(rating)}</span>
      <span className="text-[#dadce0]">{"★".repeat(5 - rating)}</span>
    </span>
  );
}

/** Google reviews shown in the website's reviews section, entered by hand. */
export function ReviewsView() {
  const { isOwner } = useAuth();
  const toast = useToast();
  const { data, error, loading, reload, setData } = useApiData(() => reviewsApi.list(), []);
  const [editing, setEditing] = useState<AdminReview | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<AdminReview | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const replace = (review: AdminReview) =>
    setData((list) => (list?.some((r) => r.id === review.id) ? list.map((r) => (r.id === review.id ? review : r)) : [...(list ?? []), review]));

  const toggleVisible = async (review: AdminReview, isVisible: boolean) => {
    setBusyId(review.id);
    replace({ ...review, isVisible });
    try {
      replace(await reviewsApi.update(review.id, { isVisible }));
      toast(isVisible ? "Review shown on the website." : "Review hidden from the website.");
    } catch (err) {
      replace(review);
      toast(err instanceof ApiError ? err.message : "That didn't work. Please try again.", "error");
    } finally {
      setBusyId(null);
    }
  };

  /** Swap a review with its neighbour, then save the new order for every review. */
  const move = async (index: number, direction: -1 | 1) => {
    if (!data) return;
    const target = index + direction;
    if (target < 0 || target >= data.length) return;
    const reordered = [...data];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setData(() => reordered.map((r, i) => ({ ...r, sortOrder: i })));
    setBusyId("order");
    try {
      await Promise.all(reordered.map((r, i) => (r.sortOrder === i ? null : reviewsApi.update(r.id, { sortOrder: i }))));
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "The new order couldn't be saved.", "error");
      reload();
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusyId(deleting.id);
    try {
      await reviewsApi.remove(deleting.id);
      setData((list) => list?.filter((r) => r.id !== deleting.id));
      toast("Review deleted.");
      setDeleting(null);
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "The review couldn't be deleted.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const openForm = (review: AdminReview | null) => {
    setEditing(review);
    setFormOpen(true);
  };

  return (
    <>
      <PageHeader
        title="Google reviews"
        description="Copy reviews from your Google Business Profile. Visible reviews appear on the website in this order, in Google's style."
        actions={
          <Button icon={<PlusIcon className="size-4.5" />} onClick={() => openForm(null)}>
            Add review
          </Button>
        }
      />

      <SummaryCard />

      {error && !data && <Card><ErrorState message={error.message} onRetry={reload} /></Card>}
      {loading && !data && <LoadingState label="Loading reviews…" />}
      {data && data.length === 0 && (
        <Card><EmptyState title="No reviews yet" message="Add your first Google review to show it on the website." action={<Button onClick={() => openForm(null)}>Add review</Button>} /></Card>
      )}
      {data && data.length > 0 && (
        <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {data.map((review, index) => (
            <li key={review.id}>
              <Card className={`flex h-full flex-col p-4 sm:p-5 ${review.isVisible ? "" : "bg-[#faf8f5]"}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{review.authorName}</p>
                    <p className="text-xs text-cocoa/55">{review.reviewDate ? formatDate(review.reviewDate) : "No date"}</p>
                  </div>
                  <Stars rating={review.rating} />
                </div>
                <p className={`mt-3 line-clamp-4 flex-1 text-sm leading-6 ${review.isVisible ? "text-cocoa/80" : "text-cocoa/50"}`}>{review.text}</p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-cocoa/10 pt-3">
                  <label className="flex items-center gap-2 text-xs">
                    <Toggle checked={review.isVisible} onChange={(v) => toggleVisible(review, v)} disabled={busyId === review.id} label={`Show ${review.authorName}'s review on website`} />
                    <span className="text-cocoa/70">{review.isVisible ? "Shown" : "Hidden"}</span>
                  </label>
                  <div className="flex gap-0.5">
                    <Button variant="ghost" size="sm" disabled={index === 0 || busyId === "order"} onClick={() => move(index, -1)} aria-label="Move earlier" icon={<ChevronLeftIcon className="size-4" />} />
                    <Button variant="ghost" size="sm" disabled={index === data.length - 1 || busyId === "order"} onClick={() => move(index, 1)} aria-label="Move later" icon={<ChevronRightIcon className="size-4" />} />
                    <Button variant="ghost" size="sm" onClick={() => openForm(review)} icon={<EditIcon className="size-4" />} aria-label={`Edit ${review.authorName}'s review`} />
                    {isOwner && (
                      <Button variant="ghost" size="sm" className="text-[#8a3833]" onClick={() => setDeleting(review)} icon={<TrashIcon className="size-4" />} aria-label={`Delete ${review.authorName}'s review`} />
                    )}
                  </div>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <ReviewFormModal open={formOpen} review={editing} onClose={() => setFormOpen(false)} onSaved={replace} />

      <ConfirmDialog
        open={!!deleting}
        title={`Delete ${deleting?.authorName ?? "this"}'s review?`}
        message="It will be removed from the website and can't be restored. Tip: you can hide it instead."
        confirmLabel="Delete review"
        busy={busyId === deleting?.id}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}

/** Google rating, total review count and links shown above the reviews on the website. */
function SummaryCard() {
  const toast = useToast();
  const { data } = useApiData(() => reviewsApi.getSettings(), []);
  const [form, setForm] = useState({ rating: "", totalReviews: "", googleMapsUrl: "", writeReviewUrl: "" });
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!data) return;
    const text = (value: ReviewSettings[keyof ReviewSettings]) => (value === null ? "" : String(value));
    setForm({ rating: text(data.rating), totalReviews: text(data.totalReviews), googleMapsUrl: text(data.googleMapsUrl), writeReviewUrl: text(data.writeReviewUrl) });
  }, [data]);

  const set = (key: keyof typeof form, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      await reviewsApi.saveSettings(form);
      toast("Google summary saved.");
    } catch (err) {
      if (err instanceof ApiError && err.details) {
        setErrors({ rating: err.field("rating"), totalReviews: err.field("totalReviews"), googleMapsUrl: err.field("googleMapsUrl"), writeReviewUrl: err.field("writeReviewUrl") });
      }
      toast(err instanceof ApiError ? err.message : "The summary couldn't be saved.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="mb-6 p-4 sm:p-5">
      <form onSubmit={onSubmit} noValidate>
        <p className="font-display text-xl">Google rating summary</p>
        <p className="mt-1 mb-4 text-sm text-cocoa/65">Copy these from your Google Business Profile. Leave the rating and total empty to work them out from the reviews below.</p>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Field label="Google rating" htmlFor="rs-rating" error={errors.rating} optional>
            <TextInput id="rs-rating" inputMode="decimal" value={form.rating} onChange={(e) => set("rating", e.target.value)} placeholder="e.g. 4.9" invalid={!!errors.rating} />
          </Field>
          <Field label="Total Google reviews" htmlFor="rs-total" error={errors.totalReviews} optional>
            <TextInput id="rs-total" inputMode="numeric" value={form.totalReviews} onChange={(e) => set("totalReviews", e.target.value)} placeholder="e.g. 128" invalid={!!errors.totalReviews} />
          </Field>
          <Field label="Google Maps link" htmlFor="rs-maps" error={errors.googleMapsUrl} optional hint='For "See all reviews on Google"'>
            <TextInput id="rs-maps" value={form.googleMapsUrl} onChange={(e) => set("googleMapsUrl", e.target.value)} placeholder="https://maps.app.goo.gl/…" invalid={!!errors.googleMapsUrl} />
          </Field>
          <Field label="Write-a-review link" htmlFor="rs-write" error={errors.writeReviewUrl} optional hint='For "Review us on Google"'>
            <TextInput id="rs-write" value={form.writeReviewUrl} onChange={(e) => set("writeReviewUrl", e.target.value)} placeholder="https://g.page/r/…/review" invalid={!!errors.writeReviewUrl} />
          </Field>
        </div>
        <div className="mt-4 flex justify-end">
          <Button type="submit" variant="secondary" loading={saving}>
            Save summary
          </Button>
        </div>
      </form>
    </Card>
  );
}

type FormState = { authorName: string; rating: string; text: string; reviewDate: string; photoUrl: string; isVisible: boolean };

function ReviewFormModal({ open, review, onClose, onSaved }: { open: boolean; review: AdminReview | null; onClose: () => void; onSaved: (r: AdminReview) => void }) {
  const toast = useToast();
  const [form, setForm] = useState<FormState>({ authorName: "", rating: "5", text: "", reviewDate: "", photoUrl: "", isVisible: true });
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm({
      authorName: review?.authorName ?? "",
      rating: String(review?.rating ?? 5),
      text: review?.text ?? "",
      reviewDate: review?.reviewDate ?? "",
      photoUrl: review?.photoUrl ?? "",
      isVisible: review?.isVisible ?? true,
    });
    setErrors({});
    setFormError(null);
  }, [open, review]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    const found: typeof errors = {};
    if (!form.authorName.trim()) found.authorName = "Please enter the reviewer's name.";
    if (!form.text.trim()) found.text = "Please paste the review text.";
    if (form.photoUrl.trim() && !form.photoUrl.trim().startsWith("https://")) found.photoUrl = "Use a full https:// link, or leave it empty.";
    setErrors(found);
    if (Object.keys(found).length) return;

    const input: ReviewInput = {
      authorName: form.authorName.trim(),
      rating: Number(form.rating),
      text: form.text.trim(),
      reviewDate: form.reviewDate || null,
      photoUrl: form.photoUrl.trim() || null,
      isVisible: form.isVisible,
    };
    setSaving(true);
    try {
      const saved = review ? await reviewsApi.update(review.id, input) : await reviewsApi.create(input);
      onSaved(saved);
      toast(review ? "Review updated." : "Review added.");
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.details) {
        setErrors({ authorName: err.field("authorName"), rating: err.field("rating"), text: err.field("text"), reviewDate: err.field("reviewDate"), photoUrl: err.field("photoUrl") });
      }
      setFormError(err instanceof ApiError ? err.message : "The review couldn't be saved.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={saving ? () => {} : onClose}
      title={review ? "Edit review" : "Add a Google review"}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="review-form" loading={saving}>
            {review ? "Save changes" : "Add review"}
          </Button>
        </>
      }
    >
      <form id="review-form" onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
        {formError && (
          <div className="sm:col-span-2">
            <InlineAlert>{formError}</InlineAlert>
          </div>
        )}
        <Field label="Reviewer's name" htmlFor="rv-name" error={errors.authorName}>
          <TextInput id="rv-name" value={form.authorName} onChange={(e) => set("authorName", e.target.value)} invalid={!!errors.authorName} maxLength={120} />
        </Field>
        <Field label="Stars" htmlFor="rv-rating" error={errors.rating}>
          <SelectInput id="rv-rating" value={form.rating} onChange={(e) => set("rating", e.target.value)}>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {"★".repeat(n)} ({n})
              </option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Review text" htmlFor="rv-text" error={errors.text} className="sm:col-span-2">
          <TextArea id="rv-text" value={form.text} onChange={(e) => set("text", e.target.value)} invalid={!!errors.text} maxLength={4000} className="min-h-36" />
        </Field>
        <Field label="Date posted on Google" htmlFor="rv-date" error={errors.reviewDate} optional hint='Shown as "2 weeks ago"'>
          <TextInput id="rv-date" type="date" value={form.reviewDate} onChange={(e) => set("reviewDate", e.target.value)} invalid={!!errors.reviewDate} />
        </Field>
        <Field label="Reviewer's photo link" htmlFor="rv-photo" error={errors.photoUrl} optional hint="Leave empty to show their initial">
          <TextInput id="rv-photo" value={form.photoUrl} onChange={(e) => set("photoUrl", e.target.value)} invalid={!!errors.photoUrl} placeholder="https://lh3.googleusercontent.com/…" />
        </Field>
        <div className="flex items-center justify-between gap-4 rounded-xl bg-cream/60 px-4 py-3 sm:col-span-2">
          <div>
            <p className="text-sm font-semibold">Show on website</p>
            <p className="text-xs text-cocoa/60">Hidden reviews stay saved but don&apos;t appear on the site.</p>
          </div>
          <Toggle checked={form.isVisible} onChange={(v) => set("isVisible", v)} label="Show on website" />
        </div>
      </form>
    </Modal>
  );
}
