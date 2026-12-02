import { z } from "zod";
import { db } from "./db";
import { ALLOWED_IMAGE_HOSTS } from "./constants";
import { HttpError } from "./http";
import { destroyImage, verifyUpload } from "./cloudinary";
import { slugify } from "./slug";
import type { Service } from "@/lib/generated/prisma/client";

const HOST_PATTERN = new RegExp(`^(${ALLOWED_IMAGE_HOSTS.map((host) => host.replace(/\./g, "\\.")).join("|")})$`);
const IMAGE_URL_MESSAGE = `Image address must be an https link from ${ALLOWED_IMAGE_HOSTS.join(" or ")}.`;

/** An https address on one of the allowed image hosts (Unsplash, Cloudinary). */
const imageUrl = z.url({ protocol: /^https$/, hostname: HOST_PATTERN, error: IMAGE_URL_MESSAGE });

const price = z
  .number({ error: "Price must be a number with at most 2 decimals." })
  .min(0)
  .max(1_000_000)
  .refine((value) => Math.abs(Math.round(value * 100) - value * 100) < 1e-6, {
    error: "Price must be a number with at most 2 decimals.",
  });

const duration = z.number({ error: "Duration must be a whole number of minutes." }).int({ error: "Duration must be a whole number of minutes." }).min(5).max(600);

/** POST /api/admin/services */
export const createServiceSchema = z.strictObject({
  name: z.string().trim().min(2, { error: "Name must be 2–120 characters." }).max(120, { error: "Name must be 2–120 characters." }),
  category: z.string().trim().min(1, { error: 'Category must be 1–40 characters (e.g. "Hair").' }).max(40, { error: 'Category must be 1–40 characters (e.g. "Hair").' }),
  description: z.string().trim().min(1, { error: "Description must be 1–500 characters." }).max(500, { error: "Description must be 1–500 characters." }),
  price: price.nullish(),
  durationMinutes: duration.nullish(),
  imageUrl: z.preprocess((value) => (typeof value === "string" && value.trim() === "" ? null : typeof value === "string" ? value.trim() : value), imageUrl.nullish()),
  imageAlt: z.preprocess((value) => (typeof value === "string" && value.trim() === "" ? null : typeof value === "string" ? value.trim() : value), z.string().max(200).nullish()),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
});

/** PATCH /api/admin/services/:id — any of the fields above; null clears price, duration or image. */
export const updateServiceSchema = createServiceSchema.partial().strict();

const SERVICE_ORDER = [{ sortOrder: "asc" as const }, { createdAt: "asc" as const }];

/** Active services for the public website, in display order. */
export async function listActiveServices() {
  const services = await db().service.findMany({ where: { isActive: true }, orderBy: SERVICE_ORDER });
  return services.map(toPublicService);
}

export async function listAllServices() {
  const services = await db().service.findMany({ orderBy: SERVICE_ORDER, include: { _count: { select: { appointments: true } } } });
  return services.map(toAdminService);
}

export async function getService(id: string) {
  return toAdminService(await findOrThrow(id));
}

export async function createService(input: z.infer<typeof createServiceSchema>) {
  const prisma = db();
  const last = await prisma.service.findFirst({ orderBy: { sortOrder: "desc" }, select: { sortOrder: true } });
  const service = await prisma.service.create({
    data: {
      name: input.name,
      category: input.category,
      description: input.description,
      price: input.price ?? null,
      durationMinutes: input.durationMinutes ?? null,
      imageUrl: input.imageUrl ?? null,
      imageAlt: input.imageAlt ?? null,
      isActive: input.isActive ?? true,
      slug: await uniqueSlug(input.name),
      sortOrder: input.sortOrder ?? (last ? last.sortOrder + 1 : 0),
    },
    include: { _count: { select: { appointments: true } } },
  });
  return toAdminService(service);
}

export async function updateService(id: string, input: z.infer<typeof updateServiceSchema>) {
  const existing = await findOrThrow(id);
  const imageChanged = input.imageUrl !== undefined && input.imageUrl !== existing.imageUrl;

  const service = await db().service.update({
    where: { id },
    data: {
      ...input,
      ...(imageChanged ? { imagePublicId: null } : {}),
    },
    include: { _count: { select: { appointments: true } } },
  });
  if (imageChanged) await destroyImage(existing.imagePublicId);
  return toAdminService(service);
}

/** Deletes a service. Past appointments keep the service's name. */
export async function deleteService(id: string) {
  const existing = await findOrThrow(id);
  await db().service.delete({ where: { id } });
  await destroyImage(existing.imagePublicId);
  return { deleted: true };
}

/** Attaches a photo the browser already uploaded to Cloudinary, and removes the previous one. */
export async function attachServiceImage(id: string, publicId: string) {
  const existing = await findOrThrow(id);
  const uploaded = await verifyUpload(publicId, "services");
  const service = await db().service.update({
    where: { id },
    data: { imageUrl: uploaded.url, imagePublicId: uploaded.publicId, imageAlt: existing.imageAlt ?? existing.name },
    include: { _count: { select: { appointments: true } } },
  });
  if (existing.imagePublicId && existing.imagePublicId !== uploaded.publicId) await destroyImage(existing.imagePublicId);
  return toAdminService(service);
}

async function findOrThrow(id: string) {
  const service = await db().service.findUnique({ where: { id }, include: { _count: { select: { appointments: true } } } });
  if (!service) throw new HttpError(404, "Service not found.");
  return service;
}

/** "hair-styling", or "hair-styling-2" if that's taken. */
async function uniqueSlug(name: string): Promise<string> {
  const base = slugify(name);
  const taken = new Set(
    (await db().service.findMany({ where: { slug: { startsWith: base } }, select: { slug: true } })).map((service) => service.slug),
  );
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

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
