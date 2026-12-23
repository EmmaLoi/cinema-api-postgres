import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { isUUID } from 'class-validator';
import { Repository } from 'typeorm';
import { isPostgresConstraintError } from '../database/postgres-errors';
import { CreateHallDto } from './dto/create-hall.dto';
import type { Hall, HallWithSeats, Seat } from './entities/hall.entity';
import { HallEntity } from './entities/hall.orm-entity';

@Injectable()
export class HallsService {
  constructor(
    @InjectRepository(HallEntity)
    private readonly halls: Repository<HallEntity>,
  ) {}

  findAll(): Promise<HallEntity[]> {
    return this.halls.find();
  }

  async findById(id: string): Promise<HallEntity | null> {
    return isUUID(id) ? this.halls.findOneBy({ id }) : null;
  }

  async findOne(id: string): Promise<HallEntity> {
    const hall = await this.findById(id);
    if (!hall) {
      throw new NotFoundException(`Hall ${id} was not found`);
    }
    return hall;
  }

  async create(dto: CreateHallDto): Promise<HallEntity> {
    try {
      return await this.halls.save(this.halls.create(dto));
    } catch (error) {
      if (isPostgresConstraintError(error, '23505', 'uq_halls_name')) {
        throw new ConflictException(
          `A hall named "${dto.name}" already exists`,
        );
      }
      throw error;
    }
  }

  listSeats(hall: Hall): Seat[] {
    const seats: Seat[] = [];
    for (let row = 1; row <= hall.rows; row++) {
      for (let seat = 1; seat <= hall.seatsPerRow; seat++) {
        seats.push({ row, seat });
      }
    }
    return seats;
  }

  async findWithSeats(id: string): Promise<HallWithSeats> {
    const hall = await this.findOne(id);
    return { ...hall, seats: this.listSeats(hall) };
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    try {
      const result = await this.halls.delete(id);
      if (result.affected === 0) {
        throw new NotFoundException(`Hall ${id} was not found`);
      }
    } catch (error) {
      if (isPostgresConstraintError(error, '23503', 'fk_showings_hall')) {
        throw new ConflictException('A showing references this hall');
      }
      throw error;
    }
  }
}
