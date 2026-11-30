import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, MaxLength, Min } from 'class-validator';

export class CreateRouteDto {
  @ApiProperty({ default: 'Querétaro' })
  @IsString()
  @MaxLength(50)
  routeOrigin: string;

  @ApiProperty({ default: 'Guadalajara' })
  @IsString()
  @MaxLength(50)
  routeDestination: string;

  @ApiProperty({ default: 600 })
  @IsInt()
  @Min(1)
  routePrice: number;
}