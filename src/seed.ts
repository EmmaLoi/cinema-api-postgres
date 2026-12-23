import dataSource from './database/data-source';
import { FilmEntity } from './films/entities/film.orm-entity';
import { HallEntity } from './halls/entities/hall.orm-entity';
import { BookingSeatEntity } from './showings/entities/booking-seat.orm-entity';
import { BookingEntity } from './showings/entities/booking.orm-entity';
import { ShowingEntity } from './showings/entities/showing.orm-entity';

function seedId(number: number): string {
  return `9e802698-db4b-4c33-9dd1-${String(number).padStart(12, '0')}`;
}

function showingDate(daysAhead: number): Date {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + daysAhead);
  date.setUTCHours(18, 30, 0, 0);
  return date;
}

async function seed(): Promise<void> {
  await dataSource.initialize();

  try {
    await dataSource.transaction(async (manager) => {
      await manager
        .createQueryBuilder()
        .insert()
        .into(FilmEntity)
        .values([
          {
            id: seedId(1),
            title: 'The Grand Budapest Hotel',
            durationMinutes: 99,
            releaseYear: 2014,
          },
          {
            id: seedId(2),
            title: 'The Martian',
            durationMinutes: 144,
            releaseYear: 2015,
          },
        ])
        .orIgnore()
        .execute();

      await manager
        .createQueryBuilder()
        .insert()
        .into(HallEntity)
        .values([
          { id: seedId(3), name: 'Studio Hall', rows: 4, seatsPerRow: 8 },
          { id: seedId(4), name: 'Main Auditorium', rows: 8, seatsPerRow: 12 },
        ])
        .orIgnore()
        .execute();

      await manager
        .createQueryBuilder()
        .insert()
        .into(ShowingEntity)
        .values([
          {
            id: seedId(5),
            filmId: seedId(1),
            hallId: seedId(3),
            startsAt: showingDate(1),
            price: 12500,
          },
          {
            id: seedId(6),
            filmId: seedId(2),
            hallId: seedId(4),
            startsAt: showingDate(2),
            price: 15000,
          },
          {
            id: seedId(7),
            filmId: seedId(1),
            hallId: seedId(4),
            startsAt: showingDate(3),
            price: 14000,
          },
          {
            id: seedId(8),
            filmId: seedId(2),
            hallId: seedId(3),
            startsAt: showingDate(4),
            price: 12000,
          },
        ])
        .orIgnore()
        .execute();

      const booking = await manager
        .createQueryBuilder()
        .insert()
        .into(BookingEntity)
        .values({ id: seedId(9), showingId: seedId(5), totalPrice: 12500 })
        .orIgnore()
        .returning('id')
        .execute();

      if (booking.raw.length > 0) {
        await manager.insert(BookingSeatEntity, {
          id: seedId(10),
          bookingId: seedId(9),
          showingId: seedId(5),
          row: 1,
          seat: 1,
        });
      }
    });

    console.log('Seed data is ready.');
  } finally {
    await dataSource.destroy();
  }
}

void seed().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
