import { Module } from '@nestjs/common';
import { SalonServicesService } from './salon-services.service';
import { AdminServicesController, PublicServicesController } from './services.controller';

@Module({
  controllers: [PublicServicesController, AdminServicesController],
  providers: [SalonServicesService],
})
export class ServicesModule {}
