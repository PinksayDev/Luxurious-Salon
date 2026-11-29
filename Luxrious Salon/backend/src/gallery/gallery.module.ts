import { Module } from '@nestjs/common';
import { AdminGalleryController, PublicGalleryController } from './gallery.controller';
import { GalleryService } from './gallery.service';

@Module({
  controllers: [PublicGalleryController, AdminGalleryController],
  providers: [GalleryService],
})
export class GalleryModule {}
