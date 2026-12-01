import { Controller, Get } from '@nestjs/common';
import { GoogleReviewsService } from './google-reviews.service';

/** GET /api/reviews — the salon's public Google reviews for the website (no login). */
@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviews: GoogleReviewsService) {}

  @Get()
  list() {
    return this.reviews.getReviews();
  }
}
