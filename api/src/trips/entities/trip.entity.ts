import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Route } from '../../routes/entities/route.entity';

@Entity()
export class Trip {
  @PrimaryGeneratedColumn('uuid')
  tripId: string;

  @Column('timestamptz')
  tripDate: Date;

  @Column('int')
  tripTotalSeats: number;

  @ManyToOne(() => Route, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'routeId' })
  route: Route;
}