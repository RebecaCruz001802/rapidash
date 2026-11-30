import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThan, Repository } from 'typeorm';
import { Trip } from './entities/trip.entity';
import { Route } from '../routes/entities/route.entity';
import { Seat } from '../seats/entities/seat.entity';
import { CreateTripDto } from './dto/create-trip.dto';
import { ConflictException } from '@nestjs/common';

@Injectable()
export class TripsService {
  constructor(
    @InjectRepository(Trip) private tripRepository: Repository<Trip>,
    @InjectRepository(Route) private routeRepository: Repository<Route>,
    @InjectRepository(Seat) private seatRepository: Repository<Seat>,
  ) {}

  async create(createTripDto: CreateTripDto) {
    const route = await this.routeRepository.findOne({
      where: { routeId: createTripDto.routeId },
    });
    if (!route) throw new NotFoundException('La ruta no existe');

    const date = new Date(createTripDto.tripDate);
    if (date <= new Date()) {
      throw new BadRequestException('La fecha del viaje debe ser futura');
    }

    const total = createTripDto.tripTotalSeats ?? 20;
    const trip = await this.tripRepository.save({
      tripDate: date,
      tripTotalSeats: total,
      route,
    });

    const seats: { seatNumber: number; trip: Trip }[] = [];
    for (let i = 1; i <= total; i++) {
      seats.push({ seatNumber: i, trip });
    }
    await this.seatRepository.save(seats);

    return this.findOne(trip.tripId);
  }

  findAll() {
    return this.tripRepository.find({
      where: { tripDate: MoreThan(new Date()) },
      relations: { route: true },
      order: { tripDate: 'ASC' },
    });
  }

  findByRoute(routeId: string) {
    return this.tripRepository.find({
      where: { route: { routeId }, tripDate: MoreThan(new Date()) },
      relations: { route: true },
      order: { tripDate: 'ASC' },
    });
  }

  async findOne(id: string) {
    const trip = await this.tripRepository.findOne({
      where: { tripId: id },
      relations: { route: true },
    });
    if (!trip) throw new NotFoundException('El viaje no existe');
    return trip;
  }

    async remove(id: string) {
    try {
      await this.tripRepository.delete({ tripId: id });
    } catch {
      throw new ConflictException(
        'No se puede eliminar: ya hay boletos comprados',
      );
    }
    return { message: 'Viaje eliminado' };
  }
}