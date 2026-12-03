import { z } from "zod";
import { db } from "./db";
import { HttpError } from "./http";
import { dateToDateOnly } from "./dates";
import { paginated, toAdminAppointment } from "./appointments";
import { Prisma } from "@/lib/generated/prisma/client";
import { normalizePhone } from "./phone";

export const listCustomersSchema = z.object({
  q: z.string().trim().max(100).optional(),
});

export async function listCustomers(query: z.infer<typeof listCustomersSchema> & { page: number; pageSize: number }) {
  const where: Prisma.CustomerWhereInput = {};
  if (query.q) {
    const digits = query.q.replace(/\D/g, "");
    where.OR = [
      { name: { contains: query.q, mode: "insensitive" } },
      { email: { contains: query.q, mode: "insensitive" } },
      ...(digits.length >= 3 ? [{ phone: { contains: digits } }] : []),
    ];
  }

  const prisma = db();
  const [customers, total] = await prisma.$transaction([
    prisma.customer.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      include: {
        _count: { select: { appointments: true } },
        appointments: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { createdAt: true, serviceName: true, status: true, preferredDate: true },
        },
      },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
    }),
    prisma.customer.count({ where }),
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
  return paginated(items, total, query.page, query.pageSize);
}

/** One customer's contact details and full appointment history (newest first). */
export async function getCustomer(id: string) {
  const customer = await db().customer.findUnique({
    where: { id },
    include: { appointments: { orderBy: [{ preferredDate: "desc" }, { createdAt: "desc" }] } },
  });
  if (!customer) throw new HttpError(404, "Customer not found.");

  return {
    id: customer.id,
    name: customer.name,
    phone: customer.phone,
    email: customer.email,
    notes: customer.notes,
    createdAt: customer.createdAt,
    updatedAt: customer.updatedAt,
    appointments: customer.appointments.map((appointment) => toAdminAppointment(appointment)),
  };
}

// ---------- Add / edit / delete ----------

const emptyToNull = (value: unknown) => (typeof value === "string" && value.trim() === "" ? null : value);

export const createCustomerSchema = z.strictObject({
  name: z.string().trim().min(2, { error: "Please enter the guest's name." }).max(120),
  phone: z.string().trim().regex(/^[+\d\s().-]{7,25}$/, { error: "Please enter a valid phone number." }),
  email: z.preprocess(emptyToNull, z.email({ error: "Please enter a valid email address." }).max(254).nullable().optional()),
  notes: z.preprocess(emptyToNull, z.string().trim().max(1000, { error: "Keep notes under 1000 characters." }).nullable().optional()),
});

export const updateCustomerSchema = createCustomerSchema.partial();

/** One customer per phone number — a second guest with the same number is refused. */
export async function createCustomer(input: z.infer<typeof createCustomerSchema>) {
  const phone = normalizePhone(input.phone);
  if (!phone) throw phoneError("Please enter a valid phone number.");
  try {
    const customer = await db().customer.create({ data: { name: input.name, phone, email: input.email ?? null, notes: input.notes ?? null } });
    return getCustomer(customer.id);
  } catch (error) {
    if (isUniqueError(error)) throw phoneError("A customer with this phone number already exists.");
    throw error;
  }
}

export async function updateCustomer(id: string, input: z.infer<typeof updateCustomerSchema>) {
  await getCustomer(id);
  const data: Prisma.CustomerUpdateInput = {};
  if (input.name !== undefined) data.name = input.name;
  if (input.email !== undefined) data.email = input.email;
  if (input.notes !== undefined) data.notes = input.notes;
  if (input.phone !== undefined) {
    const phone = normalizePhone(input.phone);
    if (!phone) throw phoneError("Please enter a valid phone number.");
    data.phone = phone;
  }
  try {
    await db().customer.update({ where: { id }, data });
  } catch (error) {
    if (isUniqueError(error)) throw phoneError("Another customer already has this phone number.");
    throw error;
  }
  return getCustomer(id);
}

/** Deletes the guest and all of their appointments. */
export async function deleteCustomer(id: string) {
  await getCustomer(id);
  const prisma = db();
  const [appointments] = await prisma.$transaction([
    prisma.appointment.deleteMany({ where: { customerId: id } }),
    prisma.customer.delete({ where: { id } }),
  ]);
  return { deleted: true, appointmentsDeleted: appointments.count };
}

function phoneError(message: string) {
  return new HttpError(message.includes("already") ? 409 : 400, message, { phone: [message] });
}

function isUniqueError(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}
