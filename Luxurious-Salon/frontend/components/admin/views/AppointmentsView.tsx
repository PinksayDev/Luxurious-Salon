"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useApiData } from "@/hooks/useApiData";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { formatDate, formatPhone, formatRelative, STATUS_LABELS } from "@/lib/admin/format";
import { appointmentsApi, type AppointmentFilters } from "@/services/admin-api";
import type { AppointmentStatus } from "@/types/admin";
import { AppointmentDetail } from "../AppointmentDetail";
import { AppointmentFormModal } from "../AppointmentFormModal";
import { PlusIcon, SearchIcon } from "../Icons";
import { Button, Card, EmptyState, ErrorState, LoadingState, PageHeader, Pagination, SelectInput, Spinner, StatusBadge, TextInput } from "../ui";

const STATUSES: (AppointmentStatus | "")[] = ["", "PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];
const PAGE_SIZE = 15;

export function AppointmentsView() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  // Filters live in the address bar, so links like ?status=PENDING work and Back/Forward behaves.
  const status = (params.get("status") ?? "") as AppointmentStatus | "";
  const sort = (params.get("sort") ?? "newest") as NonNullable<AppointmentFilters["sort"]>;
  const from = params.get("from") ?? "";
  const to = params.get("to") ?? "";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const openId = params.get("id");

  const [search, setSearch] = useState(params.get("q") ?? "");
  const [addOpen, setAddOpen] = useState(false);
  const q = useDebouncedValue(search.trim());

  const setParams = (changes: Record<string, string | number | null>, resetPage = true) => {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === "") next.delete(key);
      else next.set(key, String(value));
    }
    if (resetPage && !("page" in changes)) next.delete("page");
    const text = next.toString();
    router.replace(text ? `${pathname}?${text}` : pathname, { scroll: false });
  };

  // Keep ?q= in the address in step with the (debounced) search box.
  useEffect(() => {
    if (q !== (params.get("q") ?? "")) setParams({ q });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const { data, error, loading, reload } = useApiData(
    () => appointmentsApi.list({ q: params.get("q") ?? "", status, from, to, sort, page, pageSize: PAGE_SIZE }),
    [params.get("q"), status, from, to, sort, page],
  );

  const hasFilters = Boolean(params.get("q") || status || from || to);

  return (
    <>
      <PageHeader
        title="Appointments"
        description="Every booking — from the website or added here. Website requests start as Pending."
        actions={
          <Button icon={<PlusIcon className="size-4.5" />} onClick={() => setAddOpen(true)}>
            Add appointment
          </Button>
        }
      />

      <Card className="mb-5 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <div className="relative flex-1">
            <label htmlFor="appt-search" className="sr-only">
              Search appointments
            </label>
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-cocoa/45" />
            <TextInput
              id="appt-search"
              type="search"
              placeholder="Search name, phone, email or service"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:flex">
            <label className="flex flex-col gap-1 text-xs font-semibold text-cocoa/60">
              From
              <TextInput type="date" value={from} onChange={(e) => setParams({ from: e.target.value })} className="lg:w-40" />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold text-cocoa/60">
              To
              <TextInput type="date" value={to} min={from || undefined} onChange={(e) => setParams({ to: e.target.value })} className="lg:w-40" />
            </label>
            <label className="col-span-2 flex flex-col gap-1 text-xs font-semibold text-cocoa/60 sm:col-span-1">
              Sort by
              <SelectInput value={sort} onChange={(e) => setParams({ sort: e.target.value === "newest" ? null : e.target.value })} className="lg:w-48">
                <option value="newest">Newest requests first</option>
                <option value="oldest">Oldest requests first</option>
                <option value="upcoming">Preferred date (soonest)</option>
              </SelectInput>
            </label>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Filter by status">
          {STATUSES.map((s) => (
            <button
              key={s || "all"}
              type="button"
              role="tab"
              aria-selected={status === s}
              onClick={() => setParams({ status: s || null })}
              className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
                status === s ? "bg-rose-deep text-white" : "text-cocoa/70 hover:bg-white hover:text-cocoa"
              }`}
            >
              {s ? STATUS_LABELS[s] : "All"}
            </button>
          ))}
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                router.replace(pathname, { scroll: false });
              }}
              className="ml-auto text-sm font-medium text-rose-deep hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </Card>

      <Card className="overflow-hidden">
        {loading && data && (
          <div className="flex items-center gap-2 px-4 pt-3 text-sm text-cocoa/60">
            <Spinner className="size-3.5" /> Updating…
          </div>
        )}
        {error && !data && <ErrorState message={error.message} onRetry={reload} />}
        {loading && !data && <LoadingState label="Loading appointments…" />}

        {data && data.items.length === 0 && (
          <EmptyState
            title={hasFilters ? "No appointments match" : "No appointments yet"}
            message={hasFilters ? "Try a different search or clear the filters." : "Booking requests made on the website will appear here."}
            action={
              hasFilters ? (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setSearch("");
                    router.replace(pathname);
                  }}
                >
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        )}

        {data && data.items.length > 0 && (
          <>
            {/* Desktop table */}
            <table className="admin-table hidden lg:table">
              <thead>
                <tr>
                  <th scope="col">Guest</th>
                  <th scope="col">Service</th>
                  <th scope="col">Preferred</th>
                  <th scope="col">Status</th>
                  <th scope="col">Requested</th>
                  <th scope="col"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <p className="font-medium">{a.customer?.name}</p>
                      <p className="text-sm text-cocoa/60">{a.customer && formatPhone(a.customer.phone)}</p>
                    </td>
                    <td>{a.serviceName}</td>
                    <td>
                      <p>{formatDate(a.preferredDate)}</p>
                      <p className="text-sm text-cocoa/60">{a.preferredTime}</p>
                    </td>
                    <td><StatusBadge status={a.status} /></td>
                    <td className="text-cocoa/65">{formatRelative(a.createdAt)}</td>
                    <td className="text-right">
                      <Button variant="secondary" size="sm" onClick={() => setParams({ id: a.id }, false)} aria-label={`View ${a.customer?.name}'s appointment`}>
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Phone / small tablet cards */}
            <ul className="divide-y divide-cocoa/10 lg:hidden">
              {data.items.map((a) => (
                <li key={a.id}>
                  <button type="button" onClick={() => setParams({ id: a.id }, false)} className="w-full px-4 py-4 text-left transition-colors hover:bg-ivory sm:px-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{a.customer?.name}</p>
                        <p className="text-sm text-cocoa/70">{a.serviceName}</p>
                        <p className="text-sm text-cocoa/60">
                          {formatDate(a.preferredDate)} · {a.preferredTime}
                        </p>
                      </div>
                      <StatusBadge status={a.status} />
                    </div>
                  </button>
                </li>
              ))}
            </ul>

            <Pagination page={data.page} totalPages={data.totalPages} total={data.total} noun="appointments" onPage={(p) => setParams({ page: p > 1 ? p : null }, false)} />
          </>
        )}
      </Card>

      <AppointmentDetail appointmentId={openId} onClose={() => setParams({ id: null }, false)} onChanged={() => reload()} onDeleted={() => reload()} />

      <AppointmentFormModal open={addOpen} appointment={null} onClose={() => setAddOpen(false)} onSaved={() => reload()} />
    </>
  );
}
