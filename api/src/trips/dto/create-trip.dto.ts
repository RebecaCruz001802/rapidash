import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsInt,
  IsOptional,
  IsUUID,
  Max,
  Min,
} from 'class-validator';

export class CreateTripDto {
  @ApiProperty()
  @IsUUID()
  routeId: string;

  @ApiProperty({ default: '2026-12-20T08:00:00.000Z' })
  @IsDateString()
  tripDate: string;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(60)
  tripTotalSeats?: number;
}