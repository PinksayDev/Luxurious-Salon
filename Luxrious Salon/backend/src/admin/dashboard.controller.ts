import { Controller, Get } from '@nestjs/common';
import { AdminAuth } from '../auth/decorators';
import { DashboardService } from './dashboard.service';

/** GET /api/admin/dashboard — summary numbers, recent requests and a weekly chart. */
@Controller('admin/dashboard')
@AdminAuth()
export class DashboardController {
  constructor(private readonly dashboard: DashboardService) {}

  @Get()
  summary() {
    return this.dashboard.summary();
  }
}
