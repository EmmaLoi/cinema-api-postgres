import { ApiProperty } from '@nestjs/swagger';

export class Showing {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ format: 'uuid' })
  filmId!: string;

  @ApiProperty({ format: 'uuid' })
  hallId!: string;

  @ApiProperty({ format: 'date-time', example: '2035-06-15T15:30:00.000Z' })
  startsAt!: string;

  @ApiProperty({ example: 12500 })
  price!: number;
}

export class ShowingDetails {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'Interstellar' })
  filmTitle!: string;

  @ApiProperty({ example: 'Hall 1' })
  hallName!: string;

  @ApiProperty({ format: 'date-time', example: '2035-06-15T15:30:00.000Z' })
  startsAt!: string;

  @ApiProperty({ example: 12500 })
  price!: number;
}

export class ShowingsPage {
  @ApiProperty({ type: [ShowingDetails] })
  items!: ShowingDetails[];

  @ApiProperty({ example: 42, minimum: 0 })
  total!: number;

  @ApiProperty({ example: 1, minimum: 1 })
  page!: number;

  @ApiProperty({ example: 20, minimum: 1, maximum: 100 })
  limit!: number;
}
