import { Module } from '@nestjs/common';
import { GoogleReviewsService } from './google-reviews.service';
import { ReviewsController } from './reviews.controller';

@Module({
  controllers: [ReviewsController],
  providers: [GoogleReviewsService],
})
export class ReviewsModule {}
