import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Trip } from '../../trips/entities/trip.entity';
import { SEAT_STATUS } from '../constants/seat-status.constants';

@Entity()
export class Seat {
  @PrimaryGeneratedColumn('uuid')
  seatId: string;

  @Column('int')
  seatNumber: number;

  @Column('text', { default: SEAT_STATUS.FREE })
  seatStatus: string;

  @ManyToOne(() => Trip, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'tripId' })
  trip: Trip;
}