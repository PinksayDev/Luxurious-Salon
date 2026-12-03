"use client";

import { useEffect, useState } from "react";
import { formatDate, formatDateTime, formatPhone, STATUS_LABELS, STATUS_TRANSITIONS } from "@/lib/admin/format";
import { appointmentsApi } from "@/services/admin-api";
import { ApiError } from "@/services/api";
import type { Appointment, AppointmentStatus } from "@/types/admin";
import { AppointmentFormModal } from "./AppointmentFormModal";
import { useAuth } from "./AuthProvider";
import { ConfirmDialog } from "./ConfirmDialog";
import { EditIcon, MailIcon, PhoneIcon, TrashIcon } from "./Icons";
import { Modal } from "./Modal";
import { useToast } from "./Toast";
import { Button, ErrorState, InlineAlert, LoadingState, StatusBadge, TextArea } from "./ui";

const ACTION_LABELS: Record<AppointmentStatus, string> = {
  CONFIRMED: "Confirm appointment",
  COMPLETED: "Mark as completed",
  CANCELLED: "Cancel appointment",
  PENDING: "Reopen as pending",
};

const SUCCESS_MESSAGES: Record<AppointmentStatus, string> = {
  CONFIRMED: "Appointment confirmed.",
  COMPLETED: "Appointment marked as completed.",
  CANCELLED: "Appointment cancelled.",
  PENDING: "Appointment reopened.",
};

interface AppointmentDetailProps {
  appointmentId: string | null;
  onClose: () => void;
  /** Called after any change so the list behind can refresh. */
  onChanged: (appointment: Appointment) => void;
  /** Called after the appointment is deleted. */
  onDeleted?: () => void;
}

/** Full details of one booking request, with the actions the admin can take. */
export function AppointmentDetail({ appointmentId, onClose, onChanged, onDeleted }: AppointmentDetailProps) {
  const toast = useToast();
  const { isOwner } = useAuth();
  const [editOpen, setEditOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<AppointmentStatus | "note" | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);

  useEffect(() => {
    if (!appointmentId) return;
    let cancelled = false;
    setAppointment(null);
    setLoadError(null);
    setActionError(null);
    appointmentsApi
      .get(appointmentId)
      .then((a) => {
        if (cancelled) return;
        setAppointment(a);
        setNote(a.adminNote ?? "");
      })
      .catch((err) => !cancelled && setLoadError(err instanceof ApiError ? err.message : "Couldn't load this appointment."));
    return () => {
      cancelled = true;
    };
  }, [appointmentId]);

  const changeStatus = async (status: AppointmentStatus) => {
    if (!appointment) return;
    setBusy(status);
    setActionError(null);
    try {
      const updated = await appointmentsApi.setStatus(appointment.id, status);
      setAppointment(updated);
      onChanged(updated);
      toast(SUCCESS_MESSAGES[status]);
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "That didn't work. Please try again.");
    } finally {
      setBusy(null);
      setConfirmCancel(false);
    }
  };

  const saveNote = async () => {
    if (!appointment) return;
    setBusy("note");
    setActionError(null);
    try {
      const updated = await appointmentsApi.saveNote(appointment.id, note);
      setAppointment(updated);
      onChanged(updated);
      toast("Note saved.");
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "The note couldn't be saved.");
    } finally {
      setBusy(null);
    }
  };

  const deleteAppointment = async () => {
    if (!appointment) return;
    setDeleting(true);
    try {
      await appointmentsApi.remove(appointment.id);
      toast("Appointment deleted.");
      setConfirmDelete(false);
      onDeleted?.();
      onClose();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "The appointment couldn't be deleted.");
      setConfirmDelete(false);
    } finally {
      setDeleting(false);
    }
  };

  const nextSteps = appointment ? STATUS_TRANSITIONS[appointment.status] : [];
  const noteChanged = appointment ? note.trim() !== (appointment.adminNote ?? "") : false;

  return (
    <>
      <Modal open={!!appointmentId} onClose={onClose} title="Appointment details" size="lg">
        {loadError && <ErrorState message={loadError} />}
        {!appointment && !loadError && <LoadingState />}
        {appointment && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={appointment.status} />
                <p className="text-sm text-cocoa/60">Requested {formatDateTime(appointment.createdAt)}</p>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="sm" icon={<EditIcon className="size-4" />} onClick={() => setEditOpen(true)}>
                  Edit
                </Button>
                {isOwner && (
                  <Button variant="ghost" size="sm" className="text-[#8a3833]" icon={<TrashIcon className="size-4" />} onClick={() => setConfirmDelete(true)}>
                    Delete
                  </Button>
                )}
              </div>
            </div>

            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold tracking-[0.14em] text-cocoa/55 uppercase">Service</dt>
                <dd className="mt-1 font-display text-xl">{appointment.serviceName}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold tracking-[0.14em] text-cocoa/55 uppercase">Preferred date & time</dt>
                <dd className="mt-1 font-medium">{formatDate(appointment.preferredDate)}</dd>
                <dd className="text-sm text-cocoa/70">{appointment.preferredTime}</dd>
              </div>
              {appointment.customer && (
                <div className="sm:col-span-2">
                  <dt className="text-xs font-semibold tracking-[0.14em] text-cocoa/55 uppercase">Guest</dt>
                  <dd className="mt-1 font-medium">{appointment.customer.name}</dd>
                  <dd className="mt-2 flex flex-wrap gap-2">
                    <a
                      href={`tel:${appointment.customer.phone}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-cocoa/20 px-3 py-1.5 text-sm hover:bg-cream"
                    >
                      <PhoneIcon className="size-4" /> {formatPhone(appointment.customer.phone)}
                    </a>
                    {appointment.customer.email && (
                      <a
                        href={`mailto:${appointment.customer.email}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-cocoa/20 px-3 py-1.5 text-sm break-all hover:bg-cream"
                      >
                        <MailIcon className="size-4" /> {appointment.customer.email}
                      </a>
                    )}
                  </dd>
                </div>
              )}
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold tracking-[0.14em] text-cocoa/55 uppercase">Guest's message</dt>
                <dd className="mt-1 text-[15px] whitespace-pre-line text-cocoa/85">{appointment.notes || "—"}</dd>
              </div>
            </dl>

            <div>
              <label htmlFor="admin-note" className="text-xs font-semibold tracking-[0.14em] text-cocoa/55 uppercase">
                Private note (only admins see this)
              </label>
              <TextArea id="admin-note" className="mt-2" maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Called to confirm, prefers stylist Meera" />
              <div className="mt-2 flex justify-end">
                <Button variant="secondary" size="sm" onClick={saveNote} disabled={!noteChanged} loading={busy === "note"}>
                  Save note
                </Button>
              </div>
            </div>

            {actionError && <InlineAlert>{actionError}</InlineAlert>}

            <div className="flex flex-wrap gap-2 border-t border-cocoa/8 pt-5">
              {nextSteps.length === 0 && <p className="text-sm text-cocoa/60">This appointment is completed — no further changes are possible.</p>}
              {nextSteps.map((status) => (
                <Button
                  key={status}
                  variant={status === "CANCELLED" ? "secondary" : "primary"}
                  className={status === "CANCELLED" ? "text-[#8a3833]" : ""}
                  loading={busy === status}
                  disabled={busy !== null}
                  onClick={() => (status === "CANCELLED" ? setConfirmCancel(true) : changeStatus(status))}
                >
                  {ACTION_LABELS[status]}
                </Button>
              ))}
            </div>
            {appointment.statusChangedAt && (
              <p className="text-xs text-cocoa/50">
                Status last changed {formatDateTime(appointment.statusChangedAt)} ({STATUS_LABELS[appointment.status]})
              </p>
            )}
          </div>
        )}
      </Modal>

      <AppointmentFormModal
        open={editOpen}
        appointment={appointment}
        onClose={() => setEditOpen(false)}
        onSaved={(updated) => {
          setAppointment(updated);
          setNote(updated.adminNote ?? "");
          onChanged(updated);
        }}
      />

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this appointment?"
        message={`${appointment?.customer?.name ?? "The guest"}'s booking for ${appointment?.serviceName ?? "this service"} will be permanently removed. This can't be undone. Tip: you can cancel it instead to keep a record.`}
        confirmLabel="Delete appointment"
        busy={deleting}
        onConfirm={deleteAppointment}
        onCancel={() => setConfirmDelete(false)}
      />

      <ConfirmDialog
        open={confirmCancel}
        title="Cancel this appointment?"
        message={`${appointment?.customer?.name ?? "The guest"}'s request for ${appointment?.serviceName ?? "this service"} will be marked as cancelled. Remember to let them know. You can reopen it later if needed.`}
        confirmLabel="Cancel appointment"
        busy={busy === "CANCELLED"}
        onConfirm={() => changeStatus("CANCELLED")}
        onCancel={() => setConfirmCancel(false)}
      />
    </>
  );
}
