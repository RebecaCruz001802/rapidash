import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { SeatsService } from './seats.service';
import { Auth } from '../auth/decorators/auth.decorator';
import { ROLES } from '../auth/constants/roles.constants';

@ApiTags('Seats')
@Controller('seats')
export class SeatsController {
  constructor(private readonly seatsService: SeatsService) {}

  @Auth(ROLES.USER)
  @Get('/trip/:tripId')
  findByTrip(@Param('tripId', ParseUUIDPipe) tripId: string) {
    return this.seatsService.findByTrip(tripId);
  }
}