import { Module } from '@nestjs/common';
import { FilmsModule } from '../films/films.module';
import { HallsModule } from '../halls/halls.module';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShowingEntity } from './entities/showing.orm-entity';
import { BookingEntity } from './entities/booking.orm-entity';
import { BookingSeatEntity } from './entities/booking-seat.orm-entity';
import { ShowingsController } from './showings.controller';
import { ShowingsService } from './showings.service';

@Module({
  imports: [
    FilmsModule,
    HallsModule,
    TypeOrmModule.forFeature([ShowingEntity, BookingEntity, BookingSeatEntity]),
  ],
  controllers: [ShowingsController, BookingsController],
  providers: [ShowingsService, BookingsService],
})
export class ShowingsModule {}
