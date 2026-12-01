import { Injectable, NotFoundException } from '@nestjs/common';
import { paginated, skipTake } from '../common/dto/pagination';
import { dateToDateOnly } from '../common/utils/dates';
import type { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { toAdminAppointment } from '../appointments/appointment.mapper';
import type { ListCustomersQueryDto } from './dto/list-customers.query.dto';

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ListCustomersQueryDto) {
    const where: Prisma.CustomerWhereInput = {};
    if (query.q) {
      const digits = query.q.replace(/\D/g, '');
      where.OR = [
        { name: { contains: query.q, mode: 'insensitive' } },
        { email: { contains: query.q, mode: 'insensitive' } },
        ...(digits.length >= 3 ? [{ phone: { contains: digits } }] : []),
      ];
    }

    const [customers, total] = await this.prisma.$transaction([
      this.prisma.customer.findMany({
        where,
        orderBy: { updatedAt: 'desc' },
        include: {
          _count: { select: { appointments: true } },
          appointments: { orderBy: { createdAt: 'desc' }, take: 1, select: { createdAt: true, serviceName: true, status: true, preferredDate: true } },
        },
        ...skipTake(query),
      }),
      this.prisma.customer.count({ where }),
    ]);

    const items = customers.map((customer) => {
      const last = customer.appointments[0];
      return {
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
        email: customer.email,
        appointmentCount: customer._count.appointments,
        lastAppointment: last
          ? { serviceName: last.serviceName, status: last.status, preferredDate: dateToDateOnly(last.preferredDate), requestedAt: last.createdAt }
          : null,
        createdAt: customer.createdAt,
      };
    });
    return paginated(items, total, query);
  }

  /** One customer's contact details and full appointment history (newest first). */
  async get(id: string) {
    const customer = await this.prisma.customer.findUnique({
      where: { id },
      include: { appointments: { orderBy: [{ preferredDate: 'desc' }, { createdAt: 'desc' }] } },
    });
    if (!customer) throw new NotFoundException('Customer not found.');

    return {
      id: customer.id,
      name: customer.name,
      phone: customer.phone,
      email: customer.email,
      createdAt: customer.createdAt,
      updatedAt: customer.updatedAt,
      appointments: customer.appointments.map((appointment) => toAdminAppointment(appointment)),
    };
  }
}
