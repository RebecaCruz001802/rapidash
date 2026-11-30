import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Seat } from './entities/seat.entity';
import {
  RESERVATION_MINUTES,
  SEAT_STATUS,
} from './constants/seat-status.constants';

@Injectable()
export class SeatsService {
  constructor(
    @InjectRepository(Seat)
    private seatRepository: Repository<Seat>,
    private dataSource: DataSource,
  ) {}

 
  private isExpired(seat: Seat) {
    return (
      seat.seatStatus === SEAT_STATUS.RESERVED &&
      seat.seatReservedUntil !== null &&
      seat.seatReservedUntil.getTime() < Date.now()
    );
  }

  async findByTrip(tripId: string, userEmail: string) {
    const seats = await this.seatRepository.find({
      where: { trip: { tripId } },
      order: { seatNumber: 'ASC' },
    });
    return seats.map((seat) => {
      const expired = this.isExpired(seat);
      return {
        seatId: seat.seatId,
        seatNumber: seat.seatNumber,
        seatStatus: expired ? SEAT_STATUS.FREE : seat.seatStatus,
        seatReservedUntil: expired ? null : seat.seatReservedUntil,
        isMine: !expired && seat.seatReservedBy === userEmail,
      };
    });
  }

  async reserve(seatIds: string[], userEmail: string) {
    const now = new Date();
    const until = new Date(Date.now() + RESERVATION_MINUTES * 60 * 1000);


    await this.dataSource.transaction(async (manager) => {
      for (const seatId of seatIds) {
        const result = await manager
          .createQueryBuilder()
          .update(Seat)
          .set({
            seatStatus: SEAT_STATUS.RESERVED,
            seatReservedBy: userEmail,
            seatReservedUntil: until,
          })
          .where('"seatId" = :seatId', { seatId })
          .andWhere(
            `("seatStatus" = :free
              OR ("seatStatus" = :reserved
                  AND ("seatReservedUntil" < :now OR "seatReservedBy" = :userEmail)))`,
            {
              free: SEAT_STATUS.FREE,
              reserved: SEAT_STATUS.RESERVED,
              now,
              userEmail,
            },
          )
          .execute();

        if (result.affected === 0) {
          throw new ConflictException(
            'Uno de los asientos ya no está disponible',
          );
        }
      }
    });

    return { message: 'Asientos reservados', seatIds, reservedUntil: until };
  }

  async release(seatIds: string[], userEmail: string) {
    await this.seatRepository
      .createQueryBuilder()
      .update(Seat)
      .set({
        seatStatus: SEAT_STATUS.FREE,
        seatReservedBy: null,
        seatReservedUntil: null,
      })
      .where('"seatId" IN (:...seatIds)', { seatIds })
      .andWhere('"seatStatus" = :reserved', { reserved: SEAT_STATUS.RESERVED })
      .andWhere('"seatReservedBy" = :userEmail', { userEmail })
      .execute();
    return { message: 'Asientos liberados' };
  }
}