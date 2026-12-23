import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { ShowingEntity } from '../../showings/entities/showing.orm-entity';

@Entity('halls')
@Index('uq_halls_name', ['name'], { unique: true })
export class HallEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('varchar')
  name!: string;

  @Column('integer')
  rows!: number;

  @Column('integer', { name: 'seats_per_row' })
  seatsPerRow!: number;

  @OneToMany(() => ShowingEntity, (showing) => showing.hall)
  showings!: Relation<ShowingEntity[]>;
}
