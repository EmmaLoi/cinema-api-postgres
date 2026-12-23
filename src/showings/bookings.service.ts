import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { isUUID } from 'class-validator';
import { DataSource, Repository } from 'typeorm';
import { isPostgresConstraintError } from '../database/postgres-errors';
import type { Seat } from '../halls/entities/hall.entity';
import { HallsService } from '../halls/halls.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import type { Booking, ShowingSeat } from './entities/booking.entity';
import { BookingSeatEntity } from './entities/booking-seat.orm-entity';
import { BookingEntity } from './entities/booking.orm-entity';
import { ShowingEntity } from './entities/showing.orm-entity';
import { ShowingsService } from './showings.service';

@Injectable()
export class BookingsService {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    @InjectRepository(BookingEntity)
    private readonly bookings: Repository<BookingEntity>,
    @InjectRepository(BookingSeatEntity)
    private readonly bookingSeats: Repository<BookingSeatEntity>,
    private readonly showingsService: ShowingsService,
    private readonly hallsService: HallsService,
  ) {}

  async findAll(): Promise<Booking[]> {
    const bookings = await this.bookings.find({
      relations: { seats: true },
      order: { createdAt: 'ASC', id: 'ASC' },
    });
    return bookings.map((booking) => this.toResponse(booking, booking.seats));
  }

  async findForShowing(showingId: string): Promise<Booking[]> {
    await this.showingsService.findOne(showingId);
    const bookings = await this.bookings.find({
      where: { showingId },
      relations: { seats: true },
      order: { createdAt: 'ASC', id: 'ASC' },
    });
    return bookings.map((booking) => this.toResponse(booking, booking.seats));
  }

  async listSeats(showingId: string): Promise<ShowingSeat[]> {
    const showing = await this.showingsService.findOne(showingId);
    const hall = await this.hallsService.findOne(showing.hallId);
    const bookedSeats = await this.bookingSeats.findBy({ showingId });
    const bookedKeys = new Set(
      bookedSeats.map(({ row, seat }) => `${row}:${seat}`),
    );

    return this.hallsService.listSeats(hall).map(({ row, seat }) => ({
      row,
      seat,
      isBooked: bookedKeys.has(`${row}:${seat}`),
    }));
  }

  async create(showingId: string, dto: CreateBookingDto): Promise<Booking> {
    if (!isUUID(showingId)) {
      throw new NotFoundException(`Showing ${showingId} was not found`);
    }

    try {
      return await this.dataSource.transaction(async (manager) => {
        const showing = await manager.findOne(ShowingEntity, {
          where: { id: showingId },
          relations: { hall: true },
        });
        if (!showing) {
          throw new NotFoundException(`Showing ${showingId} was not found`);
        }

        for (const { row, seat } of dto.seats) {
          if (row > showing.hall.rows || seat > showing.hall.seatsPerRow) {
            throw new BadRequestException(
              `Seat ${row}:${seat} does not exist in this hall`,
            );
          }
        }

        const booking = await manager.save(
          manager.create(BookingEntity, {
            showingId,
            totalPrice: showing.price * dto.seats.length,
          }),
        );

        const seats = dto.seats.map(({ row, seat }) => ({ row, seat }));
        const records = [...seats]
          .sort(
            (first, second) =>
              first.row - second.row || first.seat - second.seat,
          )
          .map(({ row, seat }) => ({
            bookingId: booking.id,
            showingId,
            row,
            seat,
          }));

        await manager.insert(BookingSeatEntity, records);
        return this.toResponse(booking, seats);
      });
    } catch (error) {
      if (
        isPostgresConstraintError(
          error,
          '23505',
          'uq_booking_seats_showing_row_seat',
        )
      ) {
        throw new ConflictException('One or more seats are already booked');
      }
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    if (!isUUID(id)) {
      throw new NotFoundException(`Booking ${id} was not found`);
    }
    const result = await this.bookings.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`Booking ${id} was not found`);
    }
  }

  private toResponse(booking: BookingEntity, seats: Seat[]): Booking {
    return {
      id: booking.id,
      showingId: booking.showingId,
      totalPrice: booking.totalPrice,
      seats: seats.map(({ row, seat }) => ({ row, seat })),
    };
  }
}
