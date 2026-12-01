import { IsBoolean, IsEmail, IsOptional, IsString, Length, MaxLength } from 'class-validator';
import { Trim } from '../../common/dto/transforms';
import { MAX_PASSWORD_LENGTH } from '../password';

export class LoginDto {
  @Trim()
  @IsEmail({}, { message: 'Please enter a valid email address.' })
  @MaxLength(254)
  email: string;

  @IsString()
  @Length(1, MAX_PASSWORD_LENGTH, { message: 'Please enter your password.' })
  password: string;

  @IsOptional()
  @IsBoolean()
  rememberMe?: boolean;
}
