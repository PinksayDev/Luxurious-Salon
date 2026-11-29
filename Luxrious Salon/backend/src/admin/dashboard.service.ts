import { Injectable } from '@nestjs/common';
import { AppConfig } from '../config/app-config.service';
import { addDays, dateOnlyToDate, todayInTimeZone } from '../common/utils/dates';
import { AppointmentStatus } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { toAdminAppointment } from '../appointments/appointment.mapper';

const WEEKS_IN_CHART = 8;

@Injectable()
export class DashboardService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: AppConfig,
  ) {}

  /** Everything the admin dashboard shows, in one request. */
  async summary() {
    const today = todayInTimeZone(this.config.salonTimeZone);
    const chartStart = addDays(today, -(WEEKS_IN_CHART * 7 - 1));

    const [byStatus, totalCustomers, totalServices, activeServices, recent, upcomingConfirmed, upcomingAppointments, chartRows] =
      await this.prisma.$transaction([
        this.prisma.appointment.groupBy({ by: ['status'], _count: { _all: true }, orderBy: { status: 'asc' } }),
        this.prisma.customer.count(),
        this.prisma.service.count(),
        this.prisma.service.count({ where: { isActive: true } }),
        this.prisma.appointment.findMany({
          orderBy: { createdAt: 'desc' },
          take: 8,
          include: { customer: { select: { id: true, name: true, phone: true, email: true } } },
        }),
        this.prisma.appointment.count({
          where: { status: 'CONFIRMED', preferredDate: { gte: dateOnlyToDate(today) } },
        }),
        this.prisma.appointment.findMany({
          where: { status: 'CONFIRMED', preferredDate: { gte: dateOnlyToDate(today) } },
          orderBy: [{ preferredDate: 'asc' }, { createdAt: 'asc' }],
          take: 5,
          include: { customer: { select: { id: true, name: true, phone: true, email: true } } },
        }),
        this.prisma.appointment.findMany({
          where: { createdAt: { gte: dateOnlyToDate(chartStart) } },
          select: { createdAt: true },
        }),
      ]);

    const counts = Object.fromEntries(Object.values(AppointmentStatus).map((status) => [status, 0])) as Record<AppointmentStatus, number>;
    for (const row of byStatus) {
      const count = row._count;
      counts[row.status] = typeof count === 'object' && count ? (count._all ?? 0) : 0;
    }
    const totalAppointments = Object.values(counts).reduce((sum, n) => sum + n, 0);

    // Booking requests per week for the last 8 weeks (oldest first), for the dashboard chart.
    const weeks = Array.from({ length: WEEKS_IN_CHART }, (_, i) => ({ weekStart: addDays(chartStart, i * 7), requests: 0 }));
    for (const { createdAt } of chartRows) {
      const day = todayInTimeZone(this.config.salonTimeZone, createdAt);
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
}
