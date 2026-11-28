import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ default: 'user@gmail.com' })
  @IsEmail()
  userEmail: string;

  @ApiProperty({ default: 'contraseña123' })
  @IsString()
  @MinLength(8)
  userPassword: string;
}