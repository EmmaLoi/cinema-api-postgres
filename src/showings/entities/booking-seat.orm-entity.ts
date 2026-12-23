import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { BookingEntity } from './booking.orm-entity';
import { ShowingEntity } from './showing.orm-entity';

@Entity('booking_seats')
@Index('uq_booking_seats_showing_row_seat', ['showingId', 'row', 'seat'], {
  unique: true,
})
export class BookingSeatEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid', { name: 'booking_id' })
  bookingId!: string;

  @ManyToOne(() => BookingEntity, (booking) => booking.seats, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    name: 'booking_id',
    foreignKeyConstraintName: 'fk_booking_seats_booking',
  })
  booking!: Relation<BookingEntity>;

  @Column('uuid', { name: 'showing_id' })
  showingId!: string;

  @ManyToOne(() => ShowingEntity, (showing) => showing.bookingSeats, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({
    name: 'showing_id',
    foreignKeyConstraintName: 'fk_booking_seats_showing',
  })
  showing!: Relation<ShowingEntity>;

  @Column('integer')
  row!: number;

  @Column('integer')
  seat!: number;
}
