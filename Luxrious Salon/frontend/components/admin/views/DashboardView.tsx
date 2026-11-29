"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useApiData } from "@/hooks/useApiData";
import { formatDate, formatPhone, formatRelative } from "@/lib/admin/format";
import { dashboardApi } from "@/services/admin-api";
import { useAuth } from "../AuthProvider";
import { Card, ErrorState, LoadingState, PageHeader, StatusBadge } from "../ui";
import { WeeklyChart } from "../WeeklyChart";

function greeting(): string {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
}

export function DashboardView() {
  const { admin } = useAuth();
  const { data, error, loading, reload } = useApiData(() => dashboardApi.summary(), []);
  const [salutation, setSalutation] = useState("Welcome back");
  const firstName = admin.name.split(" ")[0];
  const todayAppointments = data?.upcomingAppointments.filter((appointment) => appointment.preferredDate === data.today) ?? [];

  useEffect(() => {
    setSalutation(greeting());
  }, []);

  return (
    <>
      <PageHeader
        title={`${salutation}, ${firstName}`}
        description="A clear view of today's bookings and the details that need your attention."
      />

      {error && !data && (
        <Card>
          <ErrorState message={error.message} onRetry={reload} />
        </Card>
      )}
      {loading && !data && <LoadingState label="Preparing your salon overview…" />}

      {data && (
        <div className="space-y-7">
          <section aria-label="Appointment summary" className="grid grid-cols-2 border-y border-cocoa/10 bg-white sm:grid-cols-4">
            {[
              { label: "All appointments", value: data.appointments.total, href: "/admin/appointments" },
              { label: "Awaiting response", value: data.appointments.pending, href: "/admin/appointments?status=PENDING", attention: data.appointments.pending > 0 },
              { label: "Confirmed", value: data.appointments.confirmed, href: "/admin/appointments?status=CONFIRMED" },
              { label: "Completed", value: data.appointments.completed, href: "/admin/appointments?status=COMPLETED" },
            ].map(({ label, value, href, attention }, index) => (
              <Link
                key={label}
                href={href}
                className={`group border-cocoa/10 p-4 transition-colors hover:bg-ivory sm:p-5 ${index % 2 === 1 ? "border-l" : ""} ${index > 1 ? "border-t sm:border-t-0" : ""} sm:border-l`}
              >
                <p className="text-[11px] font-semibold tracking-[0.12em] text-cocoa/55 uppercase">{label}</p>
                <p className={`mt-2 font-display text-4xl leading-none tabular-nums ${attention ? "text-rose-deep" : "text-cocoa"}`}>{value.toLocaleString("en-IN")}</p>
              </Link>
            ))}
          </section>

          <div className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
            <Card className="overflow-hidden">
              <div className="flex items-start justify-between gap-4 border-b border-cocoa/10 px-5 py-4 sm:px-6">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.16em] text-rose-deep uppercase">Today · {formatDate(data.today)}</p>
                  <h2 className="mt-1 font-display text-2xl">Today's appointments</h2>
                </div>
                <Link href="/admin/appointments?status=CONFIRMED" className="mt-1 shrink-0 text-xs font-semibold text-rose-deep hover:underline">
                  Open schedule
                </Link>
              </div>
              {todayAppointments.length === 0 ? (
                <p className="px-6 py-7 text-sm text-cocoa/60">No confirmed appointments scheduled for today.</p>
              ) : (
                <ul className="divide-y divide-cocoa/10">
                  {todayAppointments.map((appointment) => (
                    <li key={appointment.id}>
                      <Link href={`/admin/appointments?id=${appointment.id}`} className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-ivory sm:px-6">
                        <time className="w-16 shrink-0 font-display text-lg tabular-nums text-rose-deep">{appointment.preferredTime}</time>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">{appointment.customer?.name ?? "Guest"}</span>
                          <span className="mt-0.5 block truncate text-xs text-cocoa/60">{appointment.serviceName}</span>
                        </span>
                        <StatusBadge status={appointment.status} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card className="p-5 sm:p-6">
              <div className="mb-3">
                <p className="text-[10px] font-semibold tracking-[0.16em] text-rose-deep uppercase">The last 8 weeks</p>
                <h2 className="mt-1 font-display text-2xl">Booking overview</h2>
                <p className="mt-1 text-xs text-cocoa/60">Requests received by week</p>
              </div>
              <WeeklyChart weeks={data.weeklyRequests} />
            </Card>
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <Card className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-cocoa/10 px-5 py-4 sm:px-6">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.16em] text-rose-deep uppercase">Next on the calendar</p>
                  <h2 className="mt-1 font-display text-2xl">Upcoming bookings</h2>
                </div>
                <Link href="/admin/appointments?status=CONFIRMED" className="text-xs font-semibold text-rose-deep hover:underline">View all</Link>
              </div>
              {data.upcomingAppointments.length === 0 ? (
                <p className="px-6 py-7 text-sm text-cocoa/60">No upcoming confirmed appointments.</p>
              ) : (
                <ul className="divide-y divide-cocoa/10">
                  {data.upcomingAppointments.slice(0, 5).map((appointment) => (
                    <li key={appointment.id}>
                      <Link href={`/admin/appointments?id=${appointment.id}`} className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-ivory sm:px-6">
                        <time className="w-[4.5rem] shrink-0 text-xs font-semibold text-cocoa/65">{formatDate(appointment.preferredDate)}</time>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">{appointment.customer?.name ?? "Guest"}</span>
                          <span className="block truncate text-xs text-cocoa/60">{appointment.serviceName} · {appointment.preferredTime}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-cocoa/10 px-5 py-4 sm:px-6">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.16em] text-rose-deep uppercase">Guest activity</p>
                  <h2 className="mt-1 font-display text-2xl">Recent requests</h2>
                </div>
                <Link href="/admin/appointments" className="text-xs font-semibold text-rose-deep hover:underline">All requests</Link>
              </div>
              {data.recentAppointments.length === 0 ? (
                <p className="px-6 py-7 text-sm text-cocoa/60">New booking requests will appear here.</p>
              ) : (
                <ul className="divide-y divide-cocoa/10">
                  {data.recentAppointments.slice(0, 5).map((appointment) => (
                    <li key={appointment.id}>
                      <Link href={`/admin/appointments?id=${appointment.id}`} className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-ivory sm:px-6">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-cream font-display text-sm text-cocoa">
                          {(appointment.customer?.name ?? "G").charAt(0).toUpperCase()}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">{appointment.customer?.name ?? "Guest"} <span className="font-normal text-cocoa/55">requested {appointment.serviceName}</span></span>
                          <span className="block truncate text-xs text-cocoa/55">
                            {appointment.customer && `${formatPhone(appointment.customer.phone)} · `}{formatRelative(appointment.createdAt)}
                          </span>
                        </span>
                        <StatusBadge status={appointment.status} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-cocoa/10 pt-4 text-xs text-cocoa/60">
            <Link href="/admin/customers" className="hover:text-rose-deep">{data.customers.total.toLocaleString("en-IN")} customers</Link>
            <span>{data.services.active} active services <span className="text-cocoa/40">of {data.services.total}</span></span>
            <Link href="/admin/appointments?status=PENDING" className="font-semibold text-rose-deep hover:underline">Review pending requests</Link>
          </div>
        </div>
      )}
    </>
  );
}
