import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Seat } from './entities/seat.entity';

@Injectable()
export class SeatsService {
  constructor(
    @InjectRepository(Seat)
    private seatRepository: Repository<Seat>,
  ) {}

  findByTrip(tripId: string) {
    return this.seatRepository.find({
      where: { trip: { tripId } },
      order: { seatNumber: 'ASC' },
    });
  }
}