import { Injectable, NotFoundException } from '@nestjs/common';
import { CloudinaryService } from '../common/uploads/cloudinary.service';
import { assertRealImage } from '../common/uploads/image-upload';
import type { GalleryImage } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateGalleryImageDto, UpdateGalleryImageDto } from './dto/gallery.dto';

const ORDER = [{ sortOrder: 'asc' as const }, { createdAt: 'asc' as const }];

@Injectable()
export class GalleryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinary: CloudinaryService,
  ) {}

  /** Visible photos for the public website. */
  async listVisible() {
    const images = await this.prisma.galleryImage.findMany({ where: { isVisible: true }, orderBy: ORDER });
    return images.map(toPublicImage);
  }

  async listAll() {
    const images = await this.prisma.galleryImage.findMany({ orderBy: ORDER });
    return images.map(toAdminImage);
  }

  /** Uploads the photo to Cloudinary, then saves its details. */
  async create(dto: CreateGalleryImageDto, file: Express.Multer.File | undefined) {
    assertRealImage(file);
    const uploaded = await this.cloudinary.upload(file, 'gallery');
    try {
      const last = await this.prisma.galleryImage.findFirst({ orderBy: { sortOrder: 'desc' }, select: { sortOrder: true } });
      const image = await this.prisma.galleryImage.create({
        data: {
          title: dto.title,
          altText: dto.altText,
          description: dto.description,
          isVisible: dto.isVisible ?? true,
          sortOrder: dto.sortOrder ?? (last ? last.sortOrder + 1 : 0),
          imageUrl: uploaded.url,
          imagePublicId: uploaded.publicId,
          width: uploaded.width,
          height: uploaded.height,
        },
      });
      return toAdminImage(image);
    } catch (error) {
      await this.cloudinary.remove(uploaded.publicId); // don't leave an orphaned photo in Cloudinary
      throw error;
    }
  }

  async update(id: string, dto: UpdateGalleryImageDto) {
    await this.findOrThrow(id);
    const image = await this.prisma.galleryImage.update({ where: { id }, data: dto });
    return toAdminImage(image);
  }

  /** Replaces the photo file but keeps its title, description and position. */
  async replaceImage(id: string, file: Express.Multer.File | undefined) {
    assertRealImage(file);
    const existing = await this.findOrThrow(id);
    const uploaded = await this.cloudinary.upload(file, 'gallery');
    const image = await this.prisma.galleryImage.update({
      where: { id },
      data: { imageUrl: uploaded.url, imagePublicId: uploaded.publicId, width: uploaded.width, height: uploaded.height },
    });
    await this.cloudinary.remove(existing.imagePublicId);
    return toAdminImage(image);
  }

  async remove(id: string) {
    const existing = await this.findOrThrow(id);
    await this.prisma.galleryImage.delete({ where: { id } });
    await this.cloudinary.remove(existing.imagePublicId);
    return { deleted: true };
  }

  private async findOrThrow(id: string) {
    const image = await this.prisma.galleryImage.findUnique({ where: { id } });
    if (!image) throw new NotFoundException('Gallery image not found.');
    return image;
  }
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
