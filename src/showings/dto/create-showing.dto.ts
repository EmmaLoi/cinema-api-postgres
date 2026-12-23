import { ApiProperty } from '@nestjs/swagger';
import { IsISO8601, IsInt, IsUUID, Matches, Min } from 'class-validator';

export class CreateShowingDto {
  @ApiProperty({ format: 'uuid', description: 'Film ID' })
  @IsUUID()
  filmId!: string;

  @ApiProperty({ format: 'uuid', description: 'Hall ID' })
  @IsUUID()
  hallId!: string;

  @ApiProperty({
    format: 'date-time',
    example: '2035-06-15T18:30:00+03:00',
    description: 'Showing start date and time',
  })
  @IsISO8601({ strict: true, strictSeparator: true })
  @Matches(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/, {
    message: 'startsAt must include an ISO 8601 date and time',
  })
  startsAt!: string;

  @ApiProperty({
    example: 12500,
    minimum: 1,
    description: 'Ticket price in kopecks',
  })
  @IsInt()
  @Min(1)
  price!: number;
}
