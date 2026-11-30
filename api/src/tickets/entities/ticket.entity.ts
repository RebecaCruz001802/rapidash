import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Seat } from '../../seats/entities/seat.entity';

@Entity()
export class Ticket {
  @PrimaryGeneratedColumn('uuid')
  ticketId: string;

  @Column('text')
  ticketPassengerName: string;

  @Column('text')
  ticketUserEmail: string;

  @CreateDateColumn()
  ticketCreatedAt: Date;

  @OneToOne(() => Seat, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'seatId' })
  seat: Seat;
}