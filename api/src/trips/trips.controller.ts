import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { TripsService } from './trips.service';
import { CreateTripDto } from './dto/create-trip.dto';
import { Auth } from '../auth/decorators/auth.decorator';
import { ROLES } from '../auth/constants/roles.constants';

@ApiTags('Trips')
@Controller('trips')
export class TripsController {
  constructor(private readonly tripsService: TripsService) {}

  @Auth(ROLES.ADMIN)
  @Post()
  create(@Body() createTripDto: CreateTripDto) {
    return this.tripsService.create(createTripDto);
  }

  @Auth(ROLES.USER)
  @Get()
  findAll() {
    return this.tripsService.findAll();
  }

  @Auth(ROLES.USER)
  @Get('/route/:routeId')
  findByRoute(@Param('routeId', ParseUUIDPipe) routeId: string) {
    return this.tripsService.findByRoute(routeId);
  }

  @Auth(ROLES.USER)
  @Get('/:id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.tripsService.findOne(id);
  }

  @Auth(ROLES.ADMIN)
  @Delete('/:id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.tripsService.remove(id);
  }
}