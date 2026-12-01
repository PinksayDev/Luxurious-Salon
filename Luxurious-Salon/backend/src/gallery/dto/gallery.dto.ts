import { IsBoolean, IsInt, IsOptional, IsString, Length, Max, MaxLength, Min } from 'class-validator';
import { ToBoolean, ToNumber, Trim, TrimToUndefined } from '../../common/dto/transforms';

/**
 * POST /api/admin/gallery — sent as a multipart upload form together with the "image" file,
 * so true/false and numbers arrive as text and are converted first.
 */
export class CreateGalleryImageDto {
  @Trim()
  @IsString()
  @Length(1, 120, { message: 'Title must be 1–120 characters.' })
  title: string;

  @Trim()
  @IsString()
  @Length(1, 200, { message: 'Please describe the photo for visitors using screen readers (1–200 characters).' })
  altText: string;

  @IsOptional()
  @TrimToUndefined()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @ToBoolean()
  @IsBoolean({ message: 'isVisible must be true or false.' })
  isVisible?: boolean;

  @IsOptional()
  @ToNumber()
  @IsInt()
  @Min(0)
  @Max(9999)
  sortOrder?: number;
}

/** PATCH /api/admin/gallery/:id — edit the details or visibility of a photo (JSON). */
export class UpdateGalleryImageDto {
  @IsOptional()
  @Trim()
  @IsString()
  @Length(1, 120, { message: 'Title must be 1–120 characters.' })
  title?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @Length(1, 200)
  altText?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string | null;

  @IsOptional()
  @IsBoolean()
  isVisible?: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(9999)
  sortOrder?: number;
}
