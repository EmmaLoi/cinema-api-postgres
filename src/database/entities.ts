import { FilmEntity } from '../films/entities/film.orm-entity';
import { HallEntity } from '../halls/entities/hall.orm-entity';
import { BookingSeatEntity } from '../showings/entities/booking-seat.orm-entity';
import { BookingEntity } from '../showings/entities/booking.orm-entity';
import { ShowingEntity } from '../showings/entities/showing.orm-entity';

export const databaseEntities = [
  FilmEntity,
  HallEntity,
  ShowingEntity,
  BookingEntity,
  BookingSeatEntity,
];
