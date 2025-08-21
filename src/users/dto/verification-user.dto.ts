import { IsString } from 'class-validator';

export class VerificationUserDto {
  @IsString()
  email: string;
}
