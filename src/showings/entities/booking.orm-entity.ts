import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { BookingSeatEntity } from './booking-seat.orm-entity';
import { ShowingEntity } from './showing.orm-entity';

@Entity('bookings')
export class BookingEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid', { name: 'showing_id' })
  showingId!: string;

  @ManyToOne(() => ShowingEntity, (showing) => showing.bookings, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({
    name: 'showing_id',
    foreignKeyConstraintName: 'fk_bookings_showing',
  })
  showing!: Relation<ShowingEntity>;

  @Column('integer', { name: 'total_price' })
  totalPrice!: number;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt!: Date;

  @OneToMany(() => BookingSeatEntity, (seat) => seat.booking)
  seats!: Relation<BookingSeatEntity[]>;
}
