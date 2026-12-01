"use client";

import Image from "next/image";
import { useState } from "react";
import { useApiData } from "@/hooks/useApiData";
import { galleryApi } from "@/services/admin-api";
import { ApiError } from "@/services/api";
import type { AdminGalleryImage } from "@/types/admin";
import { useAuth } from "../AuthProvider";
import { ConfirmDialog } from "../ConfirmDialog";
import { GalleryFormModal } from "../GalleryFormModal";
import { EditIcon, PlusIcon, TrashIcon } from "../Icons";
import { useToast } from "../Toast";
import { Button, Card, EmptyState, ErrorState, LoadingState, PageHeader, Toggle } from "../ui";

export function GalleryView() {
  const { isOwner } = useAuth();
  const toast = useToast();
  const { data, error, loading, reload, setData } = useApiData(() => galleryApi.list(), []);
  const [editing, setEditing] = useState<AdminGalleryImage | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<AdminGalleryImage | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const replace = (image: AdminGalleryImage) =>
    setData((list) => {
      if (!list) return list;
      return list.some((i) => i.id === image.id) ? list.map((i) => (i.id === image.id ? image : i)) : [...list, image];
    });

  const toggleVisible = async (image: AdminGalleryImage, isVisible: boolean) => {
    setBusyId(image.id);
    replace({ ...image, isVisible });
    try {
      replace(await galleryApi.update(image.id, { isVisible }));
      toast(isVisible ? `“${image.title}” is now shown on the website.` : `“${image.title}” is now hidden.`);
    } catch (err) {
      replace(image);
      toast(err instanceof ApiError ? err.message : "That didn't work. Please try again.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusyId(deleting.id);
    try {
      await galleryApi.remove(deleting.id);
      setData((list) => list?.filter((i) => i.id !== deleting.id));
      toast("Photo deleted.");
      setDeleting(null);
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "The photo couldn't be deleted.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const openForm = (image: AdminGalleryImage | null) => {
    setEditing(image);
    setFormOpen(true);
  };

  const visibleCount = data?.filter((i) => i.isVisible).length ?? 0;

  return (
    <>
      <PageHeader
        title="Gallery"
        description={data ? `${visibleCount} of ${data.length} photos shown on the website, in this order.` : "Photos shown in the website's gallery."}
        actions={
          <Button icon={<PlusIcon className="size-4.5" />} onClick={() => openForm(null)}>
            Add photo
          </Button>
        }
      />

      {error && !data && (
        <Card>
          <ErrorState message={error.message} onRetry={reload} />
        </Card>
      )}
      {loading && !data && <LoadingState label="Loading photos…" />}
      {data && data.length === 0 && (
        <Card>
          <EmptyState title="No photos yet" message="Upload salon photos to show them in the website's gallery." action={<Button onClick={() => openForm(null)}>Add photo</Button>} />
        </Card>
      )}

      {data && data.length > 0 && (
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((image) => (
            <li key={image.id}>
              <Card className="overflow-hidden">
                <a href={image.imageUrl} target="_blank" rel="noreferrer" aria-label={`Preview ${image.title} in a new tab`} className="group relative block aspect-[4/3] bg-blush focus-visible:outline">
                  <Image
                    src={image.imageUrl}
                    alt={image.altText}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    className={`object-cover transition duration-300 group-hover:scale-[1.02] ${image.isVisible ? "" : "opacity-50 grayscale"}`}
                  />
                  <span className="absolute right-3 bottom-3 rounded bg-white/95 px-2.5 py-1 text-[11px] font-medium text-cocoa opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">Preview</span>
                  {!image.isVisible && (
                    <span className="absolute top-3 left-3 rounded bg-cocoa/85 px-2.5 py-1 text-xs font-medium text-white">Hidden</span>
                  )}
                </a>
                <div className="p-4 sm:p-5">
                  <p className="font-display text-xl">{image.title}</p>
                  <p className="line-clamp-1 text-sm text-cocoa/60">{image.altText}</p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-cocoa/10 pt-3">
                    <label className="flex items-center gap-2 text-xs">
                      <Toggle
                        checked={image.isVisible}
                        onChange={(v) => toggleVisible(image, v)}
                        disabled={busyId === image.id}
                        label={`Show “${image.title}” on website`}
                      />
                      {image.isVisible ? "On website" : "Hidden"}
                    </label>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" onClick={() => openForm(image)} icon={<EditIcon className="size-4" />} aria-label={`Edit “${image.title}”`} />
                      {isOwner && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-[#8a3833]"
                          onClick={() => setDeleting(image)}
                          icon={<TrashIcon className="size-4" />}
                          aria-label={`Delete “${image.title}”`}
                        />
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <GalleryFormModal open={formOpen} image={editing} onClose={() => setFormOpen(false)} onSaved={replace} />

      <ConfirmDialog
        open={!!deleting}
        title="Delete this photo?"
        message={`“${deleting?.title ?? ""}” will be removed from the gallery${deleting?.isUploaded ? " and from photo storage" : ""}. This can't be undone — you can hide it instead.`}
        confirmLabel="Delete photo"
        busy={busyId === deleting?.id}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}
