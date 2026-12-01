import { IsEmail, IsIn, IsOptional, IsString, Length, Matches, MaxLength } from 'class-validator';
import { TIME_SLOTS } from '../../common/constants';
import { Trim, TrimToUndefined } from '../../common/dto/transforms';

/**
 * POST /api/appointments — sent by the website's booking form.
 * The same rules as the form, checked again here because browser checks can be bypassed.
 * (Unknown fields such as "status" are rejected, so a booking always starts as Pending.)
 */
export class CreateAppointmentDto {
  @Trim()
  @IsString()
  @Length(2, 120, { message: 'Please enter your full name.' })
  name: string;

  @Trim()
  @IsString()
  @Matches(/^[+\d\s().-]{7,25}$/, { message: 'Please enter a valid phone number.' })
  phone: string;

  @IsOptional()
  @TrimToUndefined()
  @IsEmail({}, { message: 'Please enter a valid email address.' })
  @MaxLength(254)
  email?: string;

  @Trim()
  @IsString()
  @Length(1, 40, { message: 'Please choose a service.' })
  serviceId: string;

  @Trim()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Please choose a preferred date.' })
  date: string;

  @IsIn(TIME_SLOTS, { message: 'Please choose a preferred time.' })
  time: string;

  @IsOptional()
  @TrimToUndefined()
  @IsString()
  @MaxLength(1000, { message: 'Please keep your note under 1000 characters.' })
  notes?: string;
}
