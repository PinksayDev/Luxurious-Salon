import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AdminAuth, Roles } from '../auth/decorators';
import { ParseIdPipe } from '../common/http/parse-id.pipe';
import { imageUploadOptions } from '../common/uploads/image-upload';
import { CreateGalleryImageDto, UpdateGalleryImageDto } from './dto/gallery.dto';
import { GalleryService } from './gallery.service';

/** GET /api/gallery — visible photos for the public website (no login). */
@Controller('gallery')
export class PublicGalleryController {
  constructor(private readonly gallery: GalleryService) {}

  @Get()
  list() {
    return this.gallery.listVisible();
  }
}

/** /api/admin/gallery — manage gallery photos (admin login required). */
@Controller('admin/gallery')
@AdminAuth()
export class AdminGalleryController {
  constructor(private readonly gallery: GalleryService) {}

  @Get()
  list() {
    return this.gallery.listAll();
  }

  /** Multipart form: "image" file + title, altText, description, isVisible, sortOrder. */
  @Post()
  @UseInterceptors(FileInterceptor('image', imageUploadOptions))
  create(@Body() body: CreateGalleryImageDto, @UploadedFile() file: Express.Multer.File | undefined) {
    return this.gallery.create(body, file);
  }

  @Patch(':id')
  update(@Param('id', ParseIdPipe) id: string, @Body() body: UpdateGalleryImageDto) {
    return this.gallery.update(id, body);
  }

  @Post(':id/image')
  @UseInterceptors(FileInterceptor('image', imageUploadOptions))
  replaceImage(@Param('id', ParseIdPipe) id: string, @UploadedFile() file: Express.Multer.File | undefined) {
    return this.gallery.replaceImage(id, file);
  }

  /** Deleting is limited to the salon owner account. */
  @Delete(':id')
  @HttpCode(200)
  @Roles('OWNER')
  remove(@Param('id', ParseIdPipe) id: string) {
    return this.gallery.remove(id);
  }
}
