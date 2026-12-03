import { z } from "zod";
import { type AppointmentStatus, type Appointment, type Prisma } from "@/lib/generated/prisma/client";
import { db } from "./db";
import { MAX_BOOKING_DAYS_AHEAD, STATUS_TRANSITIONS, TIME_SLOTS } from "./constants";
import { settings } from "./env";
import { HttpError } from "./http";
import { addDays, dateOnlyToDate, dateToDateOnly, isValidDateOnly, todayInTimeZone } from "./dates";
import { normalizePhone } from "./phone";

const STATUSES = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"] as const;
const DATE_TEXT = /^\d{4}-\d{2}-\d{2}$/;

/** An empty optional text field counts as "not given". */
const optionalText = (max: number, message?: string) =>
  z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z.string().trim().max(max, message ? { error: message } : undefined).optional(),
  );

/** POST /api/appointments — the website's booking form. Same rules as the form, checked again here. */
export const createAppointmentSchema = z.strictObject({
  name: z.string().trim().min(2, { error: "Please enter your full name." }).max(120, { error: "Please enter your full name." }),
  phone: z.string().trim().regex(/^[+\d\s().-]{7,25}$/, { error: "Please enter a valid phone number." }),
  email: z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z.email({ error: "Please enter a valid email address." }).max(254).optional(),
  ),
  serviceId: z.string().trim().min(1, { error: "Please choose a service." }).max(40, { error: "Please choose a service." }),
  date: z.string().trim().regex(DATE_TEXT, { error: "Please choose a preferred date." }),
  time: z.enum(TIME_SLOTS, { error: "Please choose a preferred time." }),
  notes: optionalText(1000, "Please keep your note under 1000 characters."),
  /** Hidden spam-trap field: real visitors never fill it in. */
  website: z.string().max(500).optional(),
});

export const listAppointmentsSchema = z.object({
  q: optionalText(100),
  status: z.enum(STATUSES, { error: `Status must be one of: ${STATUSES.join(", ")}.` }).optional(),
  from: z.string().regex(DATE_TEXT, { error: "from must be a date like 2026-12-31." }).optional(),
  to: z.string().regex(DATE_TEXT, { error: "to must be a date like 2026-12-31." }).optional(),
  sort: z.enum(["newest", "oldest", "upcoming"]).optional(),
});

export const statusSchema = z.strictObject({
  status: z.enum(STATUSES, { error: `Status must be one of: ${STATUSES.join(", ")}.` }),
  adminNote: z.string().max(1000).optional(),
});

export const noteSchema = z.strictObject({
  adminNote: z.string().max(1000),
});

const phoneText = z.string().trim().regex(/^[+\d\s().-]{7,25}$/, { error: "Please enter a valid phone number." });
const nullableEmail = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? null : value),
  z.email({ error: "Please enter a valid email address." }).max(254).nullable().optional(),
);
const timeText = z.string().trim().min(1, { error: "Please enter a time." }).max(60, { error: "Keep the time under 60 characters." });

/** POST /api/admin/appointments — a booking added by the salon (phone call, walk-in…). */
export const adminCreateAppointmentSchema = z.strictObject({
  name: z.string().trim().min(2, { error: "Please enter the guest's name." }).max(120),
  phone: phoneText,
  email: nullableEmail,
  serviceId: z.string().trim().min(1, { error: "Please choose a service." }).max(40),
  date: z.string().trim().regex(DATE_TEXT, { error: "Please choose a date." }),
  time: timeText,
  notes: optionalText(1000),
  adminNote: optionalText(1000),
  status: z.enum(STATUSES).optional(),
});

/** PATCH /api/admin/appointments/:id — change the booking details (status has its own route). */
export const adminUpdateAppointmentSchema = z.strictObject({
  serviceId: z.string().trim().min(1).max(40).optional(),
  date: z.string().trim().regex(DATE_TEXT, { error: "Please choose a date." }).optional(),
  time: timeText.optional(),
  notes: z.string().trim().max(1000).nullable().optional(),
  adminNote: z.string().max(1000).nullable().optional(),
});

/** A booking entered by an admin. Any date is allowed (e.g. recording a past walk-in); any service, even hidden ones. */
export async function createAdminAppointment(input: z.infer<typeof adminCreateAppointmentSchema>) {
  const phone = normalizePhone(input.phone);
  if (!phone) throw fieldError("phone", "Please enter a valid phone number.");
  if (!isValidDateOnly(input.date)) throw fieldError("date", "Please choose a valid date.");

  const prisma = db();
  const service = await prisma.service.findUnique({ where: { id: input.serviceId } });
  if (!service) throw fieldError("serviceId", "Please choose a service.");

  const status = input.status ?? "CONFIRMED";
  const appointment = await prisma.$transaction(async (tx) => {
    const customer = await tx.customer.upsert({
      where: { phone },
      create: { name: input.name, phone, email: input.email ?? null },
      update: { name: input.name, ...(input.email ? { email: input.email } : {}) },
    });
    return tx.appointment.create({
      data: {
        customerId: customer.id,
        serviceId: service.id,
        serviceName: service.name,
        preferredDate: dateOnlyToDate(input.date),
        preferredTime: input.time,
        notes: input.notes,
        adminNote: input.adminNote,
        status,
        statusChangedAt: status === "PENDING" ? null : new Date(),
      },
      include: { customer: CUSTOMER_SUMMARY },
    });
  });
  return toAdminAppointment(appointment);
}

export async function updateAppointmentDetails(id: string, input: z.infer<typeof adminUpdateAppointmentSchema>) {
  await getAppointment(id);
  const data: Prisma.AppointmentUncheckedUpdateInput = {};

  if (input.serviceId !== undefined) {
    const service = await db().service.findUnique({ where: { id: input.serviceId } });
    if (!service) throw fieldError("serviceId", "Please choose a service.");
    data.serviceId = service.id;
    data.serviceName = service.name;
  }
  if (input.date !== undefined) {
    if (!isValidDateOnly(input.date)) throw fieldError("date", "Please choose a valid date.");
    data.preferredDate = dateOnlyToDate(input.date);
  }
  if (input.time !== undefined) data.preferredTime = input.time;
  if (input.notes !== undefined) data.notes = input.notes?.trim() || null;
  if (input.adminNote !== undefined) data.adminNote = input.adminNote?.trim() || null;

  const appointment = await db().appointment.update({ where: { id }, data, include: { customer: CUSTOMER_SUMMARY } });
  return toAdminAppointment(appointment);
}

export async function deleteAppointment(id: string) {
  await getAppointment(id);
  await db().appointment.delete({ where: { id } });
  return { deleted: true };
}

const CUSTOMER_SUMMARY = { select: { id: true, name: true, phone: true, email: true } } as const;

/** A booking request from the website. Always starts as PENDING — the salon confirms it. */
export async function createBooking(input: z.infer<typeof createAppointmentSchema>) {
  const phone = normalizePhone(input.phone);
  if (!phone) throw fieldError("phone", "Please enter a valid phone number.");

  const today = todayInTimeZone(settings().salonTimeZone);
  if (!isValidDateOnly(input.date)) throw fieldError("date", "Please choose a preferred date.");
  if (input.date < today) throw fieldError("date", "Please choose today or a future date.");
  if (input.date > addDays(today, MAX_BOOKING_DAYS_AHEAD)) {
    throw fieldError("date", `Please choose a date within the next ${MAX_BOOKING_DAYS_AHEAD} days.`);
  }

  const prisma = db();
  const service = await prisma.service.findFirst({ where: { id: input.serviceId, isActive: true } });
  if (!service) throw fieldError("serviceId", "This service is not available. Please choose another.");

  const appointment = await prisma.$transaction(async (tx) => {
    // One customer record per phone number; their latest name/email is kept.
    const customer = await tx.customer.upsert({
      where: { phone },
      create: { name: input.name, phone, email: input.email },
      update: { name: input.name, ...(input.email ? { email: input.email } : {}) },
    });
    return tx.appointment.create({
      data: {
        customerId: customer.id,
        serviceId: service.id,
        serviceName: service.name,
        preferredDate: dateOnlyToDate(input.date),
        preferredTime: input.time,
        notes: input.notes,
      },
    });
  });

  return toBookingConfirmation(appointment);
}

export async function listAppointments(query: z.infer<typeof listAppointmentsSchema> & { page: number; pageSize: number }) {
  const where: Prisma.AppointmentWhereInput = {};
  if (query.status) where.status = query.status;
  if (query.from || query.to) {
    where.preferredDate = {
      ...(query.from && isValidDateOnly(query.from) ? { gte: dateOnlyToDate(query.from) } : {}),
      ...(query.to && isValidDateOnly(query.to) ? { lte: dateOnlyToDate(query.to) } : {}),
    };
  }
  if (query.q) {
    const digits = query.q.replace(/\D/g, "");
    where.OR = [
      { customer: { name: { contains: query.q, mode: "insensitive" } } },
      { customer: { email: { contains: query.q, mode: "insensitive" } } },
      { serviceName: { contains: query.q, mode: "insensitive" } },
      ...(digits.length >= 3 ? [{ customer: { phone: { contains: digits } } }] : []),
    ];
  }

  const orderBy: Prisma.AppointmentOrderByWithRelationInput[] =
    query.sort === "upcoming" ? [{ preferredDate: "asc" }, { createdAt: "asc" }] : [{ createdAt: query.sort === "oldest" ? "asc" : "desc" }];

  const prisma = db();
  const [items, total] = await prisma.$transaction([
    prisma.appointment.findMany({ where, orderBy, include: { customer: CUSTOMER_SUMMARY }, skip: (query.page - 1) * query.pageSize, take: query.pageSize }),
    prisma.appointment.count({ where }),
  ]);
  return paginated(items.map(toAdminAppointment), total, query.page, query.pageSize);
}

export async function getAppointment(id: string) {
  const appointment = await db().appointment.findUnique({ where: { id }, include: { customer: CUSTOMER_SUMMARY } });
  if (!appointment) throw new HttpError(404, "Appointment not found.");
  return toAdminAppointment(appointment);
}

/** Confirm / complete / cancel / reopen, following the allowed steps in STATUS_TRANSITIONS. */
export async function updateAppointmentStatus(id: string, status: AppointmentStatus, adminNote?: string) {
  const prisma = db();
  const current = await prisma.appointment.findUnique({ where: { id }, select: { status: true } });
  if (!current) throw new HttpError(404, "Appointment not found.");
  if (current.status === status) return getAppointment(id);

  if (!STATUS_TRANSITIONS[current.status].includes(status)) {
    throw new HttpError(409, `A ${current.status.toLowerCase()} appointment can't be changed to ${status.toLowerCase()}.`);
  }

  const appointment = await prisma.appointment.update({
    where: { id },
    data: { status, statusChangedAt: new Date(), ...(adminNote !== undefined ? { adminNote } : {}) },
    include: { customer: CUSTOMER_SUMMARY },
  });
  return toAdminAppointment(appointment);
}

export async function updateAppointmentNote(id: string, adminNote: string) {
  await getAppointment(id);
  const appointment = await db().appointment.update({
    where: { id },
    data: { adminNote: adminNote.trim() || null },
    include: { customer: CUSTOMER_SUMMARY },
  });
  return toAdminAppointment(appointment);
}

// ---------- Shared shapes (also used by customers and the dashboard) ----------

type CustomerSummary = { id: string; name: string; phone: string; email: string | null };

/** An appointment as the admin panel sees it. */
export function toAdminAppointment(appointment: Appointment & { customer?: CustomerSummary }) {
  return {
    id: appointment.id,
    status: appointment.status,
    serviceId: appointment.serviceId,
    serviceName: appointment.serviceName,
    preferredDate: dateToDateOnly(appointment.preferredDate),
    preferredTime: appointment.preferredTime,
    notes: appointment.notes,
    adminNote: appointment.adminNote,
    statusChangedAt: appointment.statusChangedAt,
    createdAt: appointment.createdAt,
    updatedAt: appointment.updatedAt,
    ...(appointment.customer
      ? {
          customer: {
            id: appointment.customer.id,
            name: appointment.customer.name,
            phone: appointment.customer.phone,
            email: appointment.customer.email,
          },
        }
      : {}),
  };
}

/** What a guest gets back after booking — just the request details, no personal data. */
function toBookingConfirmation(appointment: Appointment) {
  return {
    id: appointment.id,
    status: appointment.status,
    serviceName: appointment.serviceName,
    preferredDate: dateToDateOnly(appointment.preferredDate),
    preferredTime: appointment.preferredTime,
  };
}

export function paginated<T>(items: T[], total: number, page: number, pageSize: number) {
  return { items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}

/** A 400 error pointing at one form field, in the same shape as other validation errors. */
function fieldError(field: string, message: string): HttpError {
  return new HttpError(400, message, { [field]: [message] });
}
