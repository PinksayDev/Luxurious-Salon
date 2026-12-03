"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useApiData } from "@/hooks/useApiData";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { formatDate, formatDateTime, formatPhone } from "@/lib/admin/format";
import { customersApi } from "@/services/admin-api";
import { ApiError } from "@/services/api";
import { useAuth } from "../AuthProvider";
import { ConfirmDialog } from "../ConfirmDialog";
import { CustomerFormModal } from "../CustomerFormModal";
import { EditIcon, MailIcon, PhoneIcon, PlusIcon, SearchIcon, TrashIcon } from "../Icons";
import { Modal } from "../Modal";
import { useToast } from "../Toast";
import { Button, Card, EmptyState, ErrorState, LoadingState, PageHeader, Pagination, Spinner, StatusBadge, TextInput } from "../ui";

const PAGE_SIZE = 20;

export function CustomersView() {
  const [search, setSearch] = useState("");
  const q = useDebouncedValue(search.trim());
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  useEffect(() => setPage(1), [q]);

  const { data, error, loading, reload } = useApiData(() => customersApi.list({ q, page, pageSize: PAGE_SIZE }), [q, page]);

  return (
    <>
      <PageHeader
        title="Customers"
        description="Every guest, from website bookings or added here. Guests are matched by phone number."
        actions={
          <Button icon={<PlusIcon className="size-4.5" />} onClick={() => setAddOpen(true)}>
            Add customer
          </Button>
        }
      />

      <Card className="mb-5 p-4">
        <div className="relative">
          <label htmlFor="cust-search" className="sr-only">
            Search customers
          </label>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-cocoa/45" />
          <TextInput id="cust-search" type="search" placeholder="Search name, phone or email" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
        </div>
      </Card>

      <Card className="overflow-hidden">
        {loading && data && (
          <div className="flex items-center gap-2 px-4 pt-3 text-sm text-cocoa/60">
            <Spinner className="size-3.5" /> Updating…
          </div>
        )}
        {error && !data && <ErrorState message={error.message} onRetry={reload} />}
        {loading && !data && <LoadingState label="Loading customers…" />}
        {data && data.items.length === 0 && (
          <EmptyState
            title={q ? "No customers match" : "No customers yet"}
            message={q ? "Try a different name, phone number or email." : "Customers appear here after their first booking request."}
          />
        )}
        {data && data.items.length > 0 && (
          <>
            <table className="admin-table hidden lg:table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Contact</th>
                  <th scope="col">Bookings</th>
                  <th scope="col">Latest request</th>
                  <th scope="col"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((c) => (
                  <tr key={c.id}>
                    <td className="font-medium">{c.name}</td>
                    <td>
                      <p>{formatPhone(c.phone)}</p>
                      <p className="text-sm text-cocoa/60">{c.email ?? "—"}</p>
                    </td>
                    <td className="tabular-nums">{c.appointmentCount}</td>
                    <td>
                      {c.lastAppointment ? (
                        <div className="flex flex-col items-start gap-1">
                          <span className="text-sm">{c.lastAppointment.serviceName} · {formatDate(c.lastAppointment.preferredDate)}</span>
                          <StatusBadge status={c.lastAppointment.status} />
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="text-right">
                      <Button variant="secondary" size="sm" onClick={() => setOpenId(c.id)} aria-label={`View ${c.name}`}>
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <ul className="divide-y divide-cocoa/10 lg:hidden">
              {data.items.map((c) => (
                <li key={c.id}>
                  <button type="button" onClick={() => setOpenId(c.id)} className="w-full px-4 py-4 text-left transition-colors hover:bg-ivory">
                    <p className="font-medium">{c.name}</p>
                    <p className="text-sm text-cocoa/70">{formatPhone(c.phone)}</p>
                    <p className="text-sm text-cocoa/60">
                      {c.appointmentCount} booking{c.appointmentCount === 1 ? "" : "s"}
                      {c.lastAppointment && ` · latest: ${c.lastAppointment.serviceName}`}
                    </p>
                  </button>
                </li>
              ))}
            </ul>

            <Pagination page={data.page} totalPages={data.totalPages} total={data.total} noun="customers" onPage={setPage} />
          </>
        )}
      </Card>

      <CustomerDetailModal customerId={openId} onClose={() => setOpenId(null)} onChanged={reload} />

      <CustomerFormModal
        open={addOpen}
        customer={null}
        onClose={() => setAddOpen(false)}
        onSaved={(created) => {
          reload();
          setOpenId(created.id);
        }}
      />
    </>
  );
}

function CustomerDetailModal({ customerId, onClose, onChanged }: { customerId: string | null; onClose: () => void; onChanged: () => void }) {
  const toast = useToast();
  const { isOwner } = useAuth();
  const { data, error, loading, setData } = useApiData(() => (customerId ? customersApi.get(customerId) : Promise.resolve(null)), [customerId]);
  const customer = data && data.id === customerId ? data : null;
  const [editOpen, setEditOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const deleteCustomer = async () => {
    if (!customer) return;
    setDeleting(true);
    try {
      const result = await customersApi.remove(customer.id);
      toast(
        result.appointmentsDeleted
          ? `${customer.name} and ${result.appointmentsDeleted} appointment${result.appointmentsDeleted === 1 ? "" : "s"} deleted.`
          : `${customer.name} deleted.`,
      );
      setConfirmDelete(false);
      onChanged();
      onClose();
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "The customer couldn't be deleted.", "error");
      setConfirmDelete(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
    <Modal open={!!customerId} onClose={onClose} title={customer?.name ?? "Customer"} description={customer ? `Guest since ${formatDate(customer.createdAt.slice(0, 10))}` : undefined} size="lg">
      {error && <ErrorState message={error.message} />}
      {loading && !customer && <LoadingState />}
      {customer && (
        <div className="space-y-6">
          <div className="flex justify-end gap-1">
            <Button variant="ghost" size="sm" icon={<EditIcon className="size-4" />} onClick={() => setEditOpen(true)}>
              Edit
            </Button>
            {isOwner && (
              <Button variant="ghost" size="sm" className="text-[#8a3833]" icon={<TrashIcon className="size-4" />} onClick={() => setConfirmDelete(true)}>
                Delete
              </Button>
            )}
          </div>
          {customer.notes && (
            <div className="rounded-xl bg-cream/60 px-4 py-3">
              <p className="text-xs font-semibold tracking-[0.14em] text-cocoa/55 uppercase">Private notes</p>
              <p className="mt-1 text-[15px] whitespace-pre-line text-cocoa/85">{customer.notes}</p>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <a href={`tel:${customer.phone}`} className="inline-flex items-center gap-1.5 rounded-full border border-cocoa/20 px-3 py-1.5 text-sm hover:bg-cream">
              <PhoneIcon className="size-4" /> {formatPhone(customer.phone)}
            </a>
            {customer.email ? (
              <a href={`mailto:${customer.email}`} className="inline-flex items-center gap-1.5 rounded-full border border-cocoa/20 px-3 py-1.5 text-sm break-all hover:bg-cream">
                <MailIcon className="size-4" /> {customer.email}
              </a>
            ) : (
              <span className="px-1 py-1.5 text-sm text-cocoa/55">No email given</span>
            )}
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold tracking-[0.14em] text-cocoa/55 uppercase">
              Appointment history ({customer.appointments.length})
            </h3>
            <ol className="space-y-2">
              {customer.appointments.map((a) => (
                <li key={a.id}>
                  <Link
                    href={`/admin/appointments?id=${a.id}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cocoa/10 px-4 py-3 hover:bg-cream/50"
                  >
                    <div>
                      <p className="font-medium">{a.serviceName}</p>
                      <p className="text-sm text-cocoa/65">
                        {formatDate(a.preferredDate)} · {a.preferredTime}
                      </p>
                      <p className="text-xs text-cocoa/50">Requested {formatDateTime(a.createdAt)}</p>
                    </div>
                    <StatusBadge status={a.status} />
                  </Link>
                </li>
              ))}
            </ol>
            {customer.appointments.length === 0 && <p className="text-sm text-cocoa/60">No appointments yet.</p>}
          </div>
        </div>
      )}
    </Modal>

    <CustomerFormModal
      open={editOpen}
      customer={customer}
      onClose={() => setEditOpen(false)}
      onSaved={(saved) => {
        setData(() => saved);
        onChanged();
      }}
    />

    <ConfirmDialog
      open={confirmDelete}
      title={`Delete ${customer?.name ?? "this customer"}?`}
      message={
        customer && customer.appointments.length > 0
          ? `This also permanently deletes their ${customer.appointments.length} appointment${customer.appointments.length === 1 ? "" : "s"}. This can't be undone.`
          : "This can't be undone."
      }
      confirmLabel="Delete customer"
      busy={deleting}
      onConfirm={deleteCustomer}
      onCancel={() => setConfirmDelete(false)}
    />
    </>
  );
}
