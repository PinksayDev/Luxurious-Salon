import { dateToDateOnly } from '../common/utils/dates';
import type { Appointment, Customer } from '../generated/prisma/client';

type CustomerSummary = Pick<Customer, 'id' | 'name' | 'phone' | 'email'>;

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

/** What a guest gets back after booking — no personal data echoed back, just the request details. */
export function toBookingConfirmation(appointment: Appointment) {
  return {
    id: appointment.id,
    status: appointment.status,
    serviceName: appointment.serviceName,
    preferredDate: dateToDateOnly(appointment.preferredDate),
    preferredTime: appointment.preferredTime,
  };
}
