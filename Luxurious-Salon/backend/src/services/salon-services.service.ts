import { Injectable, NotFoundException } from '@nestjs/common';
import { CloudinaryService } from '../common/uploads/cloudinary.service';
import { assertRealImage } from '../common/uploads/image-upload';
import { slugify } from '../common/utils/slug';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateServiceDto, UpdateServiceDto } from './dto/service.dto';
import { toAdminService, toPublicService } from './service.mapper';

// Named "SalonServicesService" to avoid confusion with NestJS's own idea of a "service" class.
@Injectable()
export class SalonServicesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinary: CloudinaryService,
  ) {}

  /** Active services for the public website, in display order. */
  async listActive() {
    const services = await this.prisma.service.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
    return services.map(toPublicService);
  }

  async listAll() {
    const services = await this.prisma.service.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      include: { _count: { select: { appointments: true } } },
    });
    return services.map(toAdminService);
  }

  async get(id: string) {
    return toAdminService(await this.findOrThrow(id));
  }

  async create(dto: CreateServiceDto) {
    const last = await this.prisma.service.findFirst({ orderBy: { sortOrder: 'desc' }, select: { sortOrder: true } });
    const service = await this.prisma.service.create({
      data: {
        ...dto,
        slug: await this.uniqueSlug(dto.name),
        sortOrder: dto.sortOrder ?? (last ? last.sortOrder + 1 : 0),
      },
      include: { _count: { select: { appointments: true } } },
    });
    return toAdminService(service);
  }

  async update(id: string, dto: UpdateServiceDto) {
    const existing = await this.findOrThrow(id);
    const imageChanged = dto.imageUrl !== undefined && dto.imageUrl !== existing.imageUrl;

    const service = await this.prisma.service.update({
      where: { id },
      data: { ...dto, ...(imageChanged ? { imagePublicId: null } : {}) },
      include: { _count: { select: { appointments: true } } },
    });
    if (imageChanged) await this.cloudinary.remove(existing.imagePublicId);
    return toAdminService(service);
  }

  /** Deletes a service. Past appointments keep the service's name. */
  async remove(id: string) {
    const existing = await this.findOrThrow(id);
    await this.prisma.service.delete({ where: { id } });
    await this.cloudinary.remove(existing.imagePublicId);
    return { deleted: true };
  }

  /** Uploads a new photo for a service and removes the old uploaded one. */
  async replaceImage(id: string, file: Express.Multer.File | undefined) {
    assertRealImage(file);
    const existing = await this.findOrThrow(id);
    const uploaded = await this.cloudinary.upload(file, 'services');
    const service = await this.prisma.service.update({
      where: { id },
      data: { imageUrl: uploaded.url, imagePublicId: uploaded.publicId, imageAlt: existing.imageAlt ?? existing.name },
      include: { _count: { select: { appointments: true } } },
    });
    await this.cloudinary.remove(existing.imagePublicId);
    return toAdminService(service);
  }

  private async findOrThrow(id: string) {
    const service = await this.prisma.service.findUnique({
      where: { id },
      include: { _count: { select: { appointments: true } } },
    });
    if (!service) throw new NotFoundException('Service not found.');
    return service;
  }

  /** "hair-styling", or "hair-styling-2" if that's taken. */
  private async uniqueSlug(name: string): Promise<string> {
    const base = slugify(name);
    const taken = new Set(
      (await this.prisma.service.findMany({ where: { slug: { startsWith: base } }, select: { slug: true } })).map((s) => s.slug),
    );
    if (!taken.has(base)) return base;
    let n = 2;
    while (taken.has(`${base}-${n}`)) n += 1;
    return `${base}-${n}`;
  }
}
