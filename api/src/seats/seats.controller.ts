import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { SeatsService } from './seats.service';
import { SeatIdsDto } from './dto/seat-ids.dto';
import { Auth } from '../auth/decorators/auth.decorator';
import { UserData } from '../auth/decorators/user.decorator';
import { ROLES } from '../auth/constants/roles.constants';

@ApiTags('Seats')
@Controller('seats')
export class SeatsController {
  constructor(private readonly seatsService: SeatsService) {}

  @Auth(ROLES.USER)
  @Get('/trip/:tripId')
  findByTrip(
    @Param('tripId', ParseUUIDPipe) tripId: string,
    @UserData() user: any,
  ) {
    return this.seatsService.findByTrip(tripId, user.userEmail);
  }

  @Auth(ROLES.USER)
  @Post('/reserve')
  reserve(@Body() seatIdsDto: SeatIdsDto, @UserData() user: any) {
    return this.seatsService.reserve(seatIdsDto.seatIds, user.userEmail);
  }

  @Auth(ROLES.USER)
  @Post('/release')
  release(@Body() seatIdsDto: SeatIdsDto, @UserData() user: any) {
    return this.seatsService.release(seatIdsDto.seatIds, user.userEmail);
  }
}