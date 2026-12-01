import { IsBoolean, IsInt, IsNumber, IsOptional, IsString, IsUrl, Length, Max, MaxLength, Min } from 'class-validator';
import { ALLOWED_IMAGE_HOSTS } from '../../common/constants';
import { Trim, TrimToUndefined } from '../../common/dto/transforms';

const IMAGE_URL_RULE = { protocols: ['https'], require_protocol: true, host_whitelist: ALLOWED_IMAGE_HOSTS };
const IMAGE_URL_MESSAGE = { message: `Image address must be an https link from ${ALLOWED_IMAGE_HOSTS.join(' or ')}.` };

/** POST /api/admin/services — add a salon service. */
export class CreateServiceDto {
  @Trim()
  @IsString()
  @Length(2, 120, { message: 'Name must be 2–120 characters.' })
  name: string;

  @Trim()
  @IsString()
  @Length(1, 40, { message: 'Category must be 1–40 characters (e.g. "Hair").' })
  category: string;

  @Trim()
  @IsString()
  @Length(1, 500, { message: 'Description must be 1–500 characters.' })
  description: string;

  /** Stored for the admin; not shown on the public website. */
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Price must be a number with at most 2 decimals.' })
  @Min(0)
  @Max(1_000_000)
  price?: number | null;

  @IsOptional()
  @IsInt({ message: 'Duration must be a whole number of minutes.' })
  @Min(5)
  @Max(600)
  durationMinutes?: number | null;

  @IsOptional()
  @TrimToUndefined()
  @IsUrl(IMAGE_URL_RULE, IMAGE_URL_MESSAGE)
  imageUrl?: string | null;

  @IsOptional()
  @TrimToUndefined()
  @IsString()
  @MaxLength(200)
  imageAlt?: string | null;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(9999)
  sortOrder?: number;
}

/** PATCH /api/admin/services/:id — change any of the fields above. Send null to clear price, duration or image. */
export class UpdateServiceDto {
  @IsOptional()
  @Trim()
  @IsString()
  @Length(2, 120, { message: 'Name must be 2–120 characters.' })
  name?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @Length(1, 40, { message: 'Category must be 1–40 characters (e.g. "Hair").' })
  category?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @Length(1, 500, { message: 'Description must be 1–500 characters.' })
  description?: string;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Price must be a number with at most 2 decimals.' })
  @Min(0)
  @Max(1_000_000)
  price?: number | null;

  @IsOptional()
  @IsInt({ message: 'Duration must be a whole number of minutes.' })
  @Min(5)
  @Max(600)
  durationMinutes?: number | null;

  @IsOptional()
  @IsUrl(IMAGE_URL_RULE, IMAGE_URL_MESSAGE)
  imageUrl?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  imageAlt?: string | null;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(9999)
  sortOrder?: number;
}
