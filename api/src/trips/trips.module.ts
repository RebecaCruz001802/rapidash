import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TripsService } from './trips.service';
import { TripsController } from './trips.controller';
import { Trip } from './entities/trip.entity';
import { Route } from '../routes/entities/route.entity';
import { Seat } from '../seats/entities/seat.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([Trip, Route, Seat]), AuthModule],
  controllers: [TripsController],
  providers: [TripsService],
})
export class TripsModule {}