"use client";

import Image from "next/image";
import { useState } from "react";
import { useApiData } from "@/hooks/useApiData";
import { formatDuration, formatPrice } from "@/lib/admin/format";
import { servicesApi } from "@/services/admin-api";
import { ApiError } from "@/services/api";
import type { AdminService } from "@/types/admin";
import { useAuth } from "../AuthProvider";
import { ConfirmDialog } from "../ConfirmDialog";
import { EditIcon, PlusIcon, TrashIcon } from "../Icons";
import { ServiceFormModal } from "../ServiceFormModal";
import { useToast } from "../Toast";
import { Button, Card, EmptyState, ErrorState, LoadingState, PageHeader, Toggle } from "../ui";

export function ServicesView() {
  const { isOwner } = useAuth();
  const toast = useToast();
  const { data, error, loading, reload, setData } = useApiData(() => servicesApi.list(), []);
  const [editing, setEditing] = useState<AdminService | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<AdminService | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const replace = (service: AdminService) =>
    setData((list) => {
      if (!list) return list;
      return list.some((s) => s.id === service.id) ? list.map((s) => (s.id === service.id ? service : s)) : [...list, service];
    });

  const toggleActive = async (service: AdminService, isActive: boolean) => {
    setBusyId(service.id);
    replace({ ...service, isActive }); // update the switch immediately
    try {
      replace(await servicesApi.update(service.id, { isActive }));
      toast(isActive ? `${service.name} is now shown on the website.` : `${service.name} is now hidden from the website.`);
    } catch (err) {
      replace(service); // undo
      toast(err instanceof ApiError ? err.message : "That didn't work. Please try again.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusyId(deleting.id);
    try {
      await servicesApi.remove(deleting.id);
      setData((list) => list?.filter((s) => s.id !== deleting.id));
      toast(`${deleting.name} deleted.`);
      setDeleting(null);
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "The service couldn't be deleted.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const openForm = (service: AdminService | null) => {
    setEditing(service);
    setFormOpen(true);
  };

  return (
    <>
      <PageHeader
        title="Services"
        description="What guests can book. Active services appear on the website in this order."
        actions={
          <Button icon={<PlusIcon className="size-4.5" />} onClick={() => openForm(null)}>
            Add service
          </Button>
        }
      />

      {error && !data && (
        <Card><ErrorState message={error.message} onRetry={reload} /></Card>
      )}
      {loading && !data && <LoadingState label="Loading services…" />}
        {data && data.length === 0 && (
          <Card><EmptyState title="No services yet" message="Add your first service to show it on the website." action={<Button onClick={() => openForm(null)}>Add service</Button>} /></Card>
        )}
        {data && data.length > 0 && (
          <ul className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
            {data.map((service) => (
              <li key={service.id}>
                <Card className={`h-full overflow-hidden ${service.isActive ? "" : "bg-[#faf8f5]"}`}>
                  <div className="relative aspect-[16/8] bg-blush">
                    {service.imageUrl ? (
                      <Image src={service.imageUrl} alt={service.imageAlt ?? ""} fill sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw" className={`object-cover ${service.isActive ? "" : "opacity-60 grayscale"}`} />
                    ) : (
                      <span className="flex size-full items-center justify-center text-xs text-cocoa/50">Service photograph</span>
                    )}
                  </div>
                  <div className="flex min-h-52 flex-col p-4 sm:p-5">
                    <p className="text-[10px] font-semibold tracking-[0.16em] text-rose-deep uppercase">{service.category}</p>
                    <div className="mt-1 flex items-start justify-between gap-3">
                      <h2 className="font-display text-2xl leading-tight">{service.name}</h2>
                      <span className="shrink-0 text-sm font-medium">{formatPrice(service.price)}</span>
                    </div>
                    <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-cocoa/65">{service.description}</p>
                    <p className="mt-3 text-xs text-cocoa/55">{formatDuration(service.durationMinutes)} <span className="px-1.5">·</span> {service.appointmentCount} booking{service.appointmentCount === 1 ? "" : "s"}</p>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-cocoa/10 pt-4">
                      <label className="flex items-center gap-2 text-xs">
                        <Toggle
                          checked={service.isActive}
                          onChange={(v) => toggleActive(service, v)}
                          disabled={busyId === service.id}
                          label={`Show ${service.name} on website`}
                        />
                        <span className={service.isActive ? "text-cocoa/75" : "text-cocoa/55"}>{service.isActive ? "Published" : "Hidden"}</span>
                      </label>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openForm(service)} icon={<EditIcon className="size-4" />} aria-label={`Edit ${service.name}`}>
                          <span className="hidden sm:inline">Edit</span>
                        </Button>
                        {isOwner && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-[#8a3833]"
                            onClick={() => setDeleting(service)}
                            icon={<TrashIcon className="size-4" />}
                            aria-label={`Delete ${service.name}`}
                          >
                            <span className="hidden sm:inline">Delete</span>
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}

      <ServiceFormModal open={formOpen} service={editing} onClose={() => setFormOpen(false)} onSaved={replace} />

      <ConfirmDialog
        open={!!deleting}
        title={`Delete ${deleting?.name ?? "this service"}?`}
        message={
          deleting && deleting.appointmentCount > 0
            ? `It will be removed from the website. Its ${deleting.appointmentCount} past booking${deleting.appointmentCount === 1 ? "" : "s"} will keep the service name. Tip: you can hide it instead.`
            : "It will be removed from the website and can't be restored. Tip: you can hide it instead."
        }
        confirmLabel="Delete service"
        busy={busyId === deleting?.id}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}
