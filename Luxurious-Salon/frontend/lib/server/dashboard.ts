import { db } from "./db";
import { settings } from "./env";
import { addDays, dateOnlyToDate, todayInTimeZone } from "./dates";
import { toAdminAppointment } from "./appointments";
import { type AppointmentStatus } from "@/lib/generated/prisma/client";

const WEEKS_IN_CHART = 8;
const STATUSES: AppointmentStatus[] = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];

/** Everything the admin dashboard shows, in one request. */
export async function getDashboard() {
  const timeZone = settings().salonTimeZone;
  const today = todayInTimeZone(timeZone);
  const chartStart = addDays(today, -(WEEKS_IN_CHART * 7 - 1));
  const prisma = db();
  const customerSummary = { select: { id: true, name: true, phone: true, email: true } } as const;

  const [byStatus, totalCustomers, totalServices, activeServices, recent, upcomingConfirmed, upcomingAppointments, chartRows] =
    await prisma.$transaction([
      prisma.appointment.groupBy({ by: ["status"], _count: { _all: true }, orderBy: { status: "asc" } }),
      prisma.customer.count(),
      prisma.service.count(),
      prisma.service.count({ where: { isActive: true } }),
      prisma.appointment.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { customer: customerSummary } }),
      prisma.appointment.count({ where: { status: "CONFIRMED", preferredDate: { gte: dateOnlyToDate(today) } } }),
      prisma.appointment.findMany({
        where: { status: "CONFIRMED", preferredDate: { gte: dateOnlyToDate(today) } },
        orderBy: [{ preferredDate: "asc" }, { createdAt: "asc" }],
        take: 5,
        include: { customer: customerSummary },
      }),
      prisma.appointment.findMany({ where: { createdAt: { gte: dateOnlyToDate(chartStart) } }, select: { createdAt: true } }),
    ]);

  const counts = Object.fromEntries(STATUSES.map((status) => [status, 0])) as Record<AppointmentStatus, number>;
  for (const row of byStatus) {
    counts[row.status] = row._count._all ?? 0;
  }
  const totalAppointments = Object.values(counts).reduce((sum, n) => sum + n, 0);

  // Booking requests per week for the last 8 weeks (oldest first), for the dashboard chart.
  const weeks = Array.from({ length: WEEKS_IN_CHART }, (_, i) => ({ weekStart: addDays(chartStart, i * 7), requests: 0 }));
  for (const { createdAt } of chartRows) {
    const day = todayInTimeZone(timeZone, createdAt);
    const index = Math.floor((dateOnlyToDate(day).getTime() - dateOnlyToDate(chartStart).getTime()) / (7 * 86_400_000));
    if (index >= 0 && index < WEEKS_IN_CHART) weeks[index].requests += 1;
  }

  return {
    appointments: {
      total: totalAppointments,
      pending: counts.PENDING,
      confirmed: counts.CONFIRMED,
      completed: counts.COMPLETED,
      cancelled: counts.CANCELLED,
      upcomingConfirmed,
    },
    customers: { total: totalCustomers },
    services: { total: totalServices, active: activeServices },
    recentAppointments: recent.map(toAdminAppointment),
    upcomingAppointments: upcomingAppointments.map(toAdminAppointment),
    weeklyRequests: weeks,
    generatedAt: new Date(),
    today,
  };
}
