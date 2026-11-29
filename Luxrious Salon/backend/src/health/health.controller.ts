import { Controller, Get } from '@nestjs/common';

// GET /api/health — a simple "is the server running?" check.
// Render uses it to know when a deploy is live.
@Controller('health')
export class HealthController {
  @Get()
  check() {
    return { status: 'ok' };
  }
}
