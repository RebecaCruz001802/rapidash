import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength } from 'class-validator';
import { SeatIdsDto } from '../../seats/dto/seat-ids.dto';

export class CreateTicketDto extends SeatIdsDto {
  @ApiProperty({ default: 'Rebeca Cruz' })
  @IsString()
  @MaxLength(80)
  passengerName: string;
}