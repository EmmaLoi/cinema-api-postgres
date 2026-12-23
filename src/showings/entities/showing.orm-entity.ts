import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { FilmEntity } from '../../films/entities/film.orm-entity';
import { HallEntity } from '../../halls/entities/hall.orm-entity';
import { BookingEntity } from './booking.orm-entity';
import { BookingSeatEntity } from './booking-seat.orm-entity';

@Entity('showings')
export class ShowingEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid', { name: 'film_id' })
  filmId!: string;

  @ManyToOne(() => FilmEntity, (film) => film.showings, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'film_id', foreignKeyConstraintName: 'fk_showings_film' })
  film!: Relation<FilmEntity>;

  @Column('uuid', { name: 'hall_id' })
  hallId!: string;

  @ManyToOne(() => HallEntity, (hall) => hall.showings, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'hall_id', foreignKeyConstraintName: 'fk_showings_hall' })
  hall!: Relation<HallEntity>;

  @Column('timestamptz', { name: 'starts_at' })
  startsAt!: Date;

  @Column('integer')
  price!: number;

  @OneToMany(() => BookingEntity, (booking) => booking.showing)
  bookings!: Relation<BookingEntity[]>;

  @OneToMany(() => BookingSeatEntity, (seat) => seat.showing)
  bookingSeats!: Relation<BookingSeatEntity[]>;
}
