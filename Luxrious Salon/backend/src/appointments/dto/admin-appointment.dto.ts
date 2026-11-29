import { IsEnum, IsIn, IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination';
import { TrimToUndefined } from '../../common/dto/transforms';
import { AppointmentStatus } from '../../generated/prisma/client';

const STATUS_MESSAGE = { message: `Status must be one of: ${Object.values(AppointmentStatus).join(', ')}.` };

/** GET /api/admin/appointments?q=&status=&from=&to=&sort=&page=&pageSize= */
export class ListAppointmentsQueryDto extends PaginationQueryDto {
  /** Searches customer name, phone, email and service name. */
  @IsOptional()
  @TrimToUndefined()
  @IsString()
  @MaxLength(100)
  q?: string;

  @IsOptional()
  @IsEnum(AppointmentStatus, STATUS_MESSAGE)
  status?: AppointmentStatus;

  /** Preferred date from (YYYY-MM-DD). */
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'from must be a date like 2026-12-31.' })
  from?: string;

  /** Preferred date to (YYYY-MM-DD). */
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'to must be a date like 2026-12-31.' })
  to?: string;

  /** newest = most recently requested first (default); upcoming = by preferred date. */
  @IsOptional()
  @IsIn(['newest', 'oldest', 'upcoming'])
  sort?: 'newest' | 'oldest' | 'upcoming';
}

/** PATCH /api/admin/appointments/:id/status — confirm, complete, cancel or reopen. */
export class UpdateAppointmentStatusDto {
  @IsEnum(AppointmentStatus, STATUS_MESSAGE)
  status: AppointmentStatus;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  adminNote?: string;
}

/** PATCH /api/admin/appointments/:id — private note visible only to admins. */
export class UpdateAppointmentNoteDto {
  @IsString()
  @MaxLength(1000)
  adminNote: string;
}
