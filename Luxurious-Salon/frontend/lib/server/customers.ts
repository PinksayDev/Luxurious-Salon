import { z } from "zod";
import { db } from "./db";
import { HttpError } from "./http";
import { dateToDateOnly } from "./dates";
import { paginated, toAdminAppointment } from "./appointments";
import type { Prisma } from "@/lib/generated/prisma/client";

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
    createdAt: customer.createdAt,
    updatedAt: customer.updatedAt,
    appointments: customer.appointments.map((appointment) => toAdminAppointment(appointment)),
  };
}
