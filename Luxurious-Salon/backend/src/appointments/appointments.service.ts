import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { AppConfig } from '../config/app-config.service';
import { MAX_BOOKING_DAYS_AHEAD, STATUS_TRANSITIONS } from '../common/constants';
import { paginated, skipTake } from '../common/dto/pagination';
import { addDays, dateOnlyToDate, isValidDateOnly, todayInTimeZone } from '../common/utils/dates';
import { normalizePhone } from '../common/utils/phone';
import { Prisma, type AppointmentStatus } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { toAdminAppointment, toBookingConfirmation } from './appointment.mapper';
import type { CreateAppointmentDto } from './dto/create-appointment.dto';
import type { ListAppointmentsQueryDto } from './dto/admin-appointment.dto';

const CUSTOMER_SUMMARY = { select: { id: true, name: true, phone: true, email: true } } as const;

@Injectable()
export class AppointmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: AppConfig,
  ) {}

  /** A booking request from the website. Always starts as PENDING — the salon confirms it. */
  async create(dto: CreateAppointmentDto) {
    const phone = normalizePhone(dto.phone);
    if (!phone) throw fieldError('phone', 'Please enter a valid phone number.');

    const today = todayInTimeZone(this.config.salonTimeZone);
    if (!isValidDateOnly(dto.date)) throw fieldError('date', 'Please choose a preferred date.');
    if (dto.date < today) throw fieldError('date', 'Please choose today or a future date.');
    if (dto.date > addDays(today, MAX_BOOKING_DAYS_AHEAD)) {
      throw fieldError('date', `Please choose a date within the next ${MAX_BOOKING_DAYS_AHEAD} days.`);
    }

    const service = await this.prisma.service.findFirst({ where: { id: dto.serviceId, isActive: true } });
    if (!service) throw fieldError('serviceId', 'This service is not available. Please choose another.');

    const appointment = await this.prisma.$transaction(async (tx) => {
      // One customer record per phone number; their latest name/email is kept.
      const customer = await tx.customer.upsert({
        where: { phone },
        create: { name: dto.name, phone, email: dto.email },
        update: { name: dto.name, ...(dto.email ? { email: dto.email } : {}) },
      });
      return tx.appointment.create({
        data: {
          customerId: customer.id,
          serviceId: service.id,
          serviceName: service.name,
          preferredDate: dateOnlyToDate(dto.date),
          preferredTime: dto.time,
          notes: dto.notes,
        },
      });
    });

    return toBookingConfirmation(appointment);
  }

  async list(query: ListAppointmentsQueryDto) {
    const where: Prisma.AppointmentWhereInput = {};
    if (query.status) where.status = query.status;
    if (query.from || query.to) {
      where.preferredDate = {
        ...(query.from && isValidDateOnly(query.from) ? { gte: dateOnlyToDate(query.from) } : {}),
        ...(query.to && isValidDateOnly(query.to) ? { lte: dateOnlyToDate(query.to) } : {}),
      };
    }
    if (query.q) {
      const digits = query.q.replace(/\D/g, '');
      where.OR = [
        { customer: { name: { contains: query.q, mode: 'insensitive' } } },
        { customer: { email: { contains: query.q, mode: 'insensitive' } } },
        { serviceName: { contains: query.q, mode: 'insensitive' } },
        ...(digits.length >= 3 ? [{ customer: { phone: { contains: digits } } }] : []),
      ];
    }

    const orderBy: Prisma.AppointmentOrderByWithRelationInput[] =
      query.sort === 'upcoming'
        ? [{ preferredDate: 'asc' }, { createdAt: 'asc' }]
        : [{ createdAt: query.sort === 'oldest' ? 'asc' : 'desc' }];

    const [items, total] = await this.prisma.$transaction([
      this.prisma.appointment.findMany({ where, orderBy, include: { customer: CUSTOMER_SUMMARY }, ...skipTake(query) }),
      this.prisma.appointment.count({ where }),
    ]);
    return paginated(items.map(toAdminAppointment), total, query);
  }

  async get(id: string) {
    const appointment = await this.prisma.appointment.findUnique({ where: { id }, include: { customer: CUSTOMER_SUMMARY } });
    if (!appointment) throw new NotFoundException('Appointment not found.');
    return toAdminAppointment(appointment);
  }

  /** Confirm / complete / cancel / reopen, following the allowed steps in STATUS_TRANSITIONS. */
  async updateStatus(id: string, status: AppointmentStatus, adminNote?: string) {
    const current = await this.prisma.appointment.findUnique({ where: { id }, select: { status: true } });
    if (!current) throw new NotFoundException('Appointment not found.');
    if (current.status === status) return this.get(id);

    if (!STATUS_TRANSITIONS[current.status].includes(status)) {
      throw new ConflictException(`A ${current.status.toLowerCase()} appointment can't be changed to ${status.toLowerCase()}.`);
    }

    const appointment = await this.prisma.appointment.update({
      where: { id },
      data: { status, statusChangedAt: new Date(), ...(adminNote !== undefined ? { adminNote } : {}) },
      include: { customer: CUSTOMER_SUMMARY },
    });
    return toAdminAppointment(appointment);
  }

  async updateNote(id: string, adminNote: string) {
    await this.get(id);
    const appointment = await this.prisma.appointment.update({
      where: { id },
      data: { adminNote: adminNote.trim() || null },
      include: { customer: CUSTOMER_SUMMARY },
    });
    return toAdminAppointment(appointment);
  }
}

/** A 400 error pointing at one form field, in the same shape as other validation errors. */
function fieldError(field: string, message: string): BadRequestException {
  return new BadRequestException({ message, details: { [field]: [message] } });
}
