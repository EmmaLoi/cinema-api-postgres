import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { isUUID } from 'class-validator';
import { Repository } from 'typeorm';
import { isPostgresConstraintError } from '../database/postgres-errors';
import { CreateFilmDto } from './dto/create-film.dto';
import { UpdateFilmDto } from './dto/update-film.dto';
import { FilmEntity } from './entities/film.orm-entity';

@Injectable()
export class FilmsService {
  constructor(
    @InjectRepository(FilmEntity)
    private readonly films: Repository<FilmEntity>,
  ) {}

  findAll(): Promise<FilmEntity[]> {
    return this.films.find();
  }

  async findById(id: string): Promise<FilmEntity | null> {
    return isUUID(id) ? this.films.findOneBy({ id }) : null;
  }

  async findOne(id: string): Promise<FilmEntity> {
    const film = await this.findById(id);
    if (!film) {
      throw new NotFoundException(`Film ${id} was not found`);
    }
    return film;
  }

  create(dto: CreateFilmDto): Promise<FilmEntity> {
    return this.films.save(this.films.create(dto));
  }

  async update(id: string, dto: UpdateFilmDto): Promise<FilmEntity> {
    await this.findOne(id);
    if (Object.keys(dto).length > 0) {
      await this.films.update(id, dto);
    }
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    try {
      const result = await this.films.delete(id);
      if (result.affected === 0) {
        throw new NotFoundException(`Film ${id} was not found`);
      }
    } catch (error) {
      if (isPostgresConstraintError(error, '23503', 'fk_showings_film')) {
        throw new ConflictException('A showing references this film');
      }
      throw error;
    }
  }
}
