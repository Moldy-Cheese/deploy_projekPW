import { IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class AuthDto {
  @IsString()
  @MinLength(3, { message: 'username minimal 3 karakter' })
  @MaxLength(30, { message: 'username maksimal 30 karakter' })
  @Matches(/^[a-zA-Z0-9_]+$/, { message: 'username hanya boleh huruf, angka, dan _' })
  username: string;

  @IsString()
  @MinLength(6, { message: 'password minimal 6 karakter' })
  @MaxLength(72, { message: 'password maksimal 72 karakter' }) // batas bcrypt
  password: string;
}
