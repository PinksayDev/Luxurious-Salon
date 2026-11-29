import type { Service } from '../generated/prisma/client';

/** What the public website receives — no price, no internal fields. */
export function toPublicService(service: Service) {
  return {
    id: service.id,
    slug: service.slug,
    name: service.name,
    category: service.category,
    description: service.description,
    imageUrl: service.imageUrl,
    imageAlt: service.imageAlt,
  };
}

/** What the admin panel receives. */
export function toAdminService(service: Service & { _count?: { appointments: number } }) {
  return {
    id: service.id,
    slug: service.slug,
    name: service.name,
    category: service.category,
    description: service.description,
    price: service.price === null ? null : Number(service.price),
    durationMinutes: service.durationMinutes,
    imageUrl: service.imageUrl,
    imageAlt: service.imageAlt,
    hasUploadedImage: Boolean(service.imagePublicId),
    isActive: service.isActive,
    sortOrder: service.sortOrder,
    appointmentCount: service._count?.appointments ?? 0,
    createdAt: service.createdAt,
    updatedAt: service.updatedAt,
  };
}
