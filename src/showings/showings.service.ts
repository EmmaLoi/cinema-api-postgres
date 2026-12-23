import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { isUUID } from 'class-validator';
import { Repository } from 'typeorm';
import { isPostgresConstraintError } from '../database/postgres-errors';
import { FilmsService } from '../films/films.service';
import { HallsService } from '../halls/halls.service';
import { CreateShowingDto } from './dto/create-showing.dto';
import { ListShowingsDto } from './dto/list-showings.dto';
import type {
  Showing,
  ShowingDetails,
  ShowingsPage,
} from './entities/showing.entity';
import { ShowingEntity } from './entities/showing.orm-entity';

@Injectable()
export class ShowingsService {
  constructor(
    @InjectRepository(ShowingEntity)
    private readonly showings: Repository<ShowingEntity>,
    private readonly filmsService: FilmsService,
    private readonly hallsService: HallsService,
  ) {}

  async create(dto: CreateShowingDto): Promise<Showing> {
    if (!(await this.filmsService.findById(dto.filmId))) {
      throw new BadRequestException(`Film ${dto.filmId} was not found`);
    }
    if (!(await this.hallsService.findById(dto.hallId))) {
      throw new BadRequestException(`Hall ${dto.hallId} was not found`);
    }

    const hasOffset = /(?:Z|[+-]\d{2}(?::?\d{2})?)$/i.test(dto.startsAt);
    const startsAt = new Date(hasOffset ? dto.startsAt : `${dto.startsAt}Z`);
    if (Number.isNaN(startsAt.getTime())) {
      throw new BadRequestException(
        'startsAt must be a valid ISO 8601 date and time',
      );
    }
    if (startsAt.getTime() < Date.now()) {
      throw new BadRequestException('startsAt must not be in the past');
    }

    try {
      const showing = await this.showings.save(
        this.showings.create({ ...dto, startsAt }),
      );
      return {
        id: showing.id,
        filmId: showing.filmId,
        hallId: showing.hallId,
        startsAt: showing.startsAt.toISOString(),
        price: showing.price,
      };
    } catch (error) {
      if (isPostgresConstraintError(error, '23503', 'fk_showings_film')) {
        throw new BadRequestException(`Film ${dto.filmId} was not found`);
      }
      if (isPostgresConstraintError(error, '23503', 'fk_showings_hall')) {
        throw new BadRequestException(`Hall ${dto.hallId} was not found`);
      }
      throw error;
    }
  }

  async findAll(query: ListShowingsDto): Promise<ShowingsPage> {
    const { page = 1, limit = 20, sort = 'asc', filmId, date } = query;
    const offset = (page - 1) * limit;
    if (!Number.isSafeInteger(offset)) {
      throw new BadRequestException('page is too large');
    }

    const builder = this.showings
      .createQueryBuilder('showing')
      .innerJoinAndSelect('showing.film', 'film')
      .innerJoinAndSelect('showing.hall', 'hall');

    if (filmId) {
      builder.andWhere('showing.filmId = :filmId', { filmId });
    }

    if (date) {
      const start = new Date(`${date}T00:00:00.000Z`);
      const end = new Date(start.getTime() + 86_400_000);
      builder.andWhere(
        'showing.startsAt >= :start AND showing.startsAt < :end',
        {
          start,
          end,
        },
      );
    }

    const [showings, total] = await builder
      .orderBy('showing.startsAt', sort === 'desc' ? 'DESC' : 'ASC')
      .addOrderBy('showing.id', 'ASC')
      .skip(offset)
      .take(limit)
      .getManyAndCount();

    return {
      items: showings.map((showing) => this.toDetails(showing)),
      total,
      page,
      limit,
    };
  }

  async findOne(id: string): Promise<ShowingEntity> {
    const showing = isUUID(id) ? await this.showings.findOneBy({ id }) : null;
    if (!showing) {
      throw new NotFoundException(`Showing ${id} was not found`);
    }
    return showing;
  }

  async findDetails(id: string): Promise<ShowingDetails> {
    const showing = isUUID(id)
      ? await this.showings.findOne({
          where: { id },
          relations: { film: true, hall: true },
        })
      : null;

    if (!showing) {
      throw new NotFoundException(`Showing ${id} was not found`);
    }

    return this.toDetails(showing);
  }

  private toDetails(showing: ShowingEntity): ShowingDetails {
    return {
      id: showing.id,
      filmTitle: showing.film.title,
      hallName: showing.hall.name,
      startsAt: showing.startsAt.toISOString(),
      price: showing.price,
    };
  }
}
