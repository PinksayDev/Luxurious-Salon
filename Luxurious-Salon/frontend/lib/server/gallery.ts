import { z } from "zod";
import { db } from "./db";
import { HttpError } from "./http";
import { destroyImage, verifyUpload } from "./cloudinary";
import type { GalleryImage } from "@/lib/generated/prisma/client";

const ORDER = [{ sortOrder: "asc" as const }, { createdAt: "asc" as const }];

const optionalDescription = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : typeof value === "string" ? value.trim() : value),
  z.string().max(500).optional(),
);

/** POST /api/admin/gallery — the photo was already uploaded to Cloudinary; this saves its details. */
export const createGallerySchema = z.strictObject({
  publicId: z.string({ error: "Please choose a photo to upload." }).min(1, { error: "Please choose a photo to upload." }).max(300),
  title: z.string().trim().min(1, { error: "Title must be 1–120 characters." }).max(120, { error: "Title must be 1–120 characters." }),
  altText: z
    .string()
    .trim()
    .min(1, { error: "Please describe the photo for visitors using screen readers (1–200 characters)." })
    .max(200, { error: "Please describe the photo for visitors using screen readers (1–200 characters)." }),
  description: optionalDescription,
  isVisible: z.boolean({ error: "isVisible must be true or false." }).optional(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
});

/** PATCH /api/admin/gallery/:id — details or visibility only (no file). */
export const updateGallerySchema = z
  .strictObject({
    title: z.string().trim().min(1, { error: "Title must be 1–120 characters." }).max(120, { error: "Title must be 1–120 characters." }).optional(),
    altText: z.string().trim().min(1).max(200).optional(),
    description: z.string().max(500).nullish(),
    isVisible: z.boolean().optional(),
    sortOrder: z.number().int().min(0).max(9999).optional(),
  });

/** POST /api/admin/gallery/:id/image — replaces the photo file only. */
export const replaceImageSchema = z.strictObject({
  publicId: z.string({ error: "Please choose a photo to upload." }).min(1, { error: "Please choose a photo to upload." }).max(300),
});

export async function listVisibleGallery() {
  const images = await db().galleryImage.findMany({ where: { isVisible: true }, orderBy: ORDER });
  return images.map(toPublicImage);
}

export async function listAllGallery() {
  const images = await db().galleryImage.findMany({ orderBy: ORDER });
  return images.map(toAdminImage);
}

export async function createGalleryImage(input: z.infer<typeof createGallerySchema>) {
  const uploaded = await verifyUpload(input.publicId, "gallery");
  await assertPhotoNotInUse(uploaded.publicId);
  try {
    const prisma = db();
    const last = await prisma.galleryImage.findFirst({ orderBy: { sortOrder: "desc" }, select: { sortOrder: true } });
    const image = await prisma.galleryImage.create({
      data: {
        title: input.title,
        altText: input.altText,
        description: input.description,
        isVisible: input.isVisible ?? true,
        sortOrder: input.sortOrder ?? (last ? last.sortOrder + 1 : 0),
        imageUrl: uploaded.url,
        imagePublicId: uploaded.publicId,
        width: uploaded.width,
        height: uploaded.height,
      },
    });
    return toAdminImage(image);
  } catch (error) {
    await destroyImage(uploaded.publicId); // don't leave an orphaned photo in Cloudinary
    throw error;
  }
}

export async function updateGalleryImage(id: string, input: z.infer<typeof updateGallerySchema>) {
  await findOrThrow(id);
  const image = await db().galleryImage.update({ where: { id }, data: input });
  return toAdminImage(image);
}

/** Replaces the photo file but keeps its title, description and position. */
export async function replaceGalleryImage(id: string, publicId: string) {
  const existing = await findOrThrow(id);
  const uploaded = await verifyUpload(publicId, "gallery");
  await assertPhotoNotInUse(uploaded.publicId);
  const image = await db().galleryImage.update({
    where: { id },
    data: { imageUrl: uploaded.url, imagePublicId: uploaded.publicId, width: uploaded.width, height: uploaded.height },
  });
  await destroyImage(existing.imagePublicId);
  return toAdminImage(image);
}

export async function deleteGalleryImage(id: string) {
  const existing = await findOrThrow(id);
  await db().galleryImage.delete({ where: { id } });
  await destroyImage(existing.imagePublicId);
  return { deleted: true };
}

async function findOrThrow(id: string): Promise<GalleryImage> {
  const image = await db().galleryImage.findUnique({ where: { id } });
  if (!image) throw new HttpError(404, "Gallery image not found.");
  return image;
}

/** Each uploaded file belongs to one photo; re-using one would let two records share a file. */
async function assertPhotoNotInUse(publicId: string): Promise<void> {
  const used = await db().galleryImage.findFirst({ where: { imagePublicId: publicId }, select: { id: true } });
  if (used) throw new HttpError(409, "This photo is already in the gallery. Please upload it again.");
}

function toPublicImage(image: GalleryImage) {
  return {
    id: image.id,
    title: image.title,
    description: image.description,
    altText: image.altText,
    imageUrl: image.imageUrl,
    width: image.width,
    height: image.height,
  };
}

function toAdminImage(image: GalleryImage) {
  return {
    ...toPublicImage(image),
    isVisible: image.isVisible,
    sortOrder: image.sortOrder,
    isUploaded: Boolean(image.imagePublicId),
    createdAt: image.createdAt,
    updatedAt: image.updatedAt,
  };
}
