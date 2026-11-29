import { IsString, Length } from 'class-validator';
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from '../password';

export class ChangePasswordDto {
  @IsString()
  @Length(1, MAX_PASSWORD_LENGTH, { message: 'Please enter your current password.' })
  currentPassword: string;

  @IsString()
  @Length(MIN_PASSWORD_LENGTH, MAX_PASSWORD_LENGTH, {
    message: `Your new password must be ${MIN_PASSWORD_LENGTH}–${MAX_PASSWORD_LENGTH} characters.`,
  })
  newPassword: string;
}
