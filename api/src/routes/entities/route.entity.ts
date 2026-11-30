import { Column, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity()
@Unique(['routeOrigin', 'routeDestination'])
export class Route {
  @PrimaryGeneratedColumn('uuid')
  routeId: string;

  @Column('text')
  routeOrigin: string;

  @Column('text')
  routeDestination: string;

  @Column('int')
  routePrice: number;
}