import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AdminAuth, Roles } from '../auth/decorators';
import { ParseIdPipe } from '../common/http/parse-id.pipe';
import { imageUploadOptions } from '../common/uploads/image-upload';
import { CreateServiceDto, UpdateServiceDto } from './dto/service.dto';
import { SalonServicesService } from './salon-services.service';

/** GET /api/services — active services for the public website (no login). */
@Controller('services')
export class PublicServicesController {
  constructor(private readonly services: SalonServicesService) {}

  @Get()
  list() {
    return this.services.listActive();
  }
}

/** /api/admin/services — manage services (admin login required). */
@Controller('admin/services')
@AdminAuth()
export class AdminServicesController {
  constructor(private readonly services: SalonServicesService) {}

  @Get()
  list() {
    return this.services.listAll();
  }

  @Get(':id')
  get(@Param('id', ParseIdPipe) id: string) {
    return this.services.get(id);
  }

  @Post()
  create(@Body() body: CreateServiceDto) {
    return this.services.create(body);
  }

  @Patch(':id')
  update(@Param('id', ParseIdPipe) id: string, @Body() body: UpdateServiceDto) {
    return this.services.update(id, body);
  }

  /** Deleting is limited to the salon owner account. */
  @Delete(':id')
  @HttpCode(200)
  @Roles('OWNER')
  remove(@Param('id', ParseIdPipe) id: string) {
    return this.services.remove(id);
  }

  /** POST /api/admin/services/:id/image — multipart form with an "image" file (JPEG/PNG/WebP, max 5 MB). */
  @Post(':id/image')
  @UseInterceptors(FileInterceptor('image', imageUploadOptions))
  uploadImage(@Param('id', ParseIdPipe) id: string, @UploadedFile() file: Express.Multer.File | undefined) {
    return this.services.replaceImage(id, file);
  }
}
