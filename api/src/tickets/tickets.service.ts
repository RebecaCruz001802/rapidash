import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { Ticket } from './entities/ticket.entity';
import { Seat } from '../seats/entities/seat.entity';
import { SEAT_STATUS } from '../seats/constants/seat-status.constants';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { User } from '../auth/entities/user.entity';
import { IDENTITY_STATUS } from '../auth/constants/identity-status.constants';
import { ForbiddenException } from '@nestjs/common';


@Injectable()
export class TicketsService {
  constructor(
    @InjectRepository(Ticket)
    private ticketRepository: Repository<Ticket>,
        @InjectRepository(User)
    private userRepository: Repository<User>,
    private dataSource: DataSource,
  ) {}

  async purchase(createTicketDto: CreateTicketDto, userEmail: string) {
        const user = await this.userRepository.findOne({ where: { userEmail } });
    if (user?.userIdentityStatus !== IDENTITY_STATUS.VERIFIED) {
      throw new ForbiddenException(
        'Debes verificar tu identidad antes de comprar',
      );
    }
    const now = new Date();

    
    const ticketIds = await this.dataSource.transaction(async (manager) => {
      const ids: string[] = [];
      for (const seatId of createTicketDto.seatIds) {
        
        const result = await manager
          .createQueryBuilder()
          .update(Seat)
          .set({ seatStatus: SEAT_STATUS.SOLD, seatReservedUntil: null })
          .where('"seatId" = :seatId', { seatId })
          .andWhere('"seatStatus" = :reserved', {
            reserved: SEAT_STATUS.RESERVED,
          })
          .andWhere('"seatReservedBy" = :userEmail', { userEmail })
          .andWhere('"seatReservedUntil" > :now', { now })
          .execute();

        if (result.affected === 0) {
          throw new ConflictException(
            'Tu reservación venció o el asiento no está reservado por ti',
          );
        }

        const ticket = await manager.save(
          manager.create(Ticket, {
            ticketPassengerName: createTicketDto.passengerName,
            ticketUserEmail: userEmail,
            seat: { seatId },
          }),
        );
        ids.push(ticket.ticketId);
      }
      return ids;
    });

    return this.ticketRepository.find({
      where: { ticketId: In(ticketIds) },
      relations: { seat: { trip: { route: true } } },
    });
  }

  findMine(userEmail: string) {
    return this.ticketRepository.find({
      where: { ticketUserEmail: userEmail },
      relations: { seat: { trip: { route: true } } },
      order: { ticketCreatedAt: 'DESC' },
    });
  }
}