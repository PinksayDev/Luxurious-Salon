import { IsEmail, IsString, Length, MaxLength } from 'class-validator';
import { Trim } from '../../common/dto/transforms';
import { MAX_PASSWORD_LENGTH } from '../password';

export class SetupAdminDto {
  @Trim()
  @IsString()
  @Length(2, 120, { message: 'Please enter your name.' })
  name: string;

  @Trim()
  @IsEmail({}, { message: 'Please enter a valid email address.' })
  @MaxLength(254)
  email: string;

  @IsString()
  @Length(12, MAX_PASSWORD_LENGTH, { message: 'Use a password between 12 and 200 characters.' })
  password: string;
}
