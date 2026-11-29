import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AdminAuth } from '../auth/decorators';
import { ParseIdPipe } from '../common/http/parse-id.pipe';
import { AppointmentsService } from './appointments.service';
import { ListAppointmentsQueryDto, UpdateAppointmentNoteDto, UpdateAppointmentStatusDto } from './dto/admin-appointment.dto';
import { CreateAppointmentDto } from './dto/create-appointment.dto';

/** POST /api/appointments — the website's booking form (no login). Max 5 requests per 10 minutes per IP. */
@Controller('appointments')
export class PublicAppointmentsController {
  constructor(private readonly appointments: AppointmentsService) {}

  @Post()
  @Throttle({ default: { limit: 5, ttl: 10 * 60 * 1000 } })
  create(@Body() body: CreateAppointmentDto) {
    return this.appointments.create(body);
  }
}

/** /api/admin/appointments — view and manage booking requests (admin login required). */
@Controller('admin/appointments')
@AdminAuth()
export class AdminAppointmentsController {
  constructor(private readonly appointments: AppointmentsService) {}

  @Get()
  list(@Query() query: ListAppointmentsQueryDto) {
    return this.appointments.list(query);
  }

  @Get(':id')
  get(@Param('id', ParseIdPipe) id: string) {
    return this.appointments.get(id);
  }

  @Patch(':id/status')
  updateStatus(@Param('id', ParseIdPipe) id: string, @Body() body: UpdateAppointmentStatusDto) {
    return this.appointments.updateStatus(id, body.status, body.adminNote);
  }

  @Patch(':id')
  updateNote(@Param('id', ParseIdPipe) id: string, @Body() body: UpdateAppointmentNoteDto) {
    return this.appointments.updateNote(id, body.adminNote);
  }
}
