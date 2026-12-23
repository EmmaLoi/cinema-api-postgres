import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsInt,
  IsObject,
  Min,
  ValidateNested,
} from 'class-validator';

export class BookingSeatDto {
  @ApiProperty({ example: 1, minimum: 1 })
  @IsInt()
  @Min(1)
  row!: number;

  @ApiProperty({ example: 2, minimum: 1 })
  @IsInt()
  @Min(1)
  seat!: number;
}

export class CreateBookingDto {
  @ApiProperty({ type: [BookingSeatDto], minItems: 1 })
  @IsArray()
  @ArrayNotEmpty()
  @IsObject({ each: true })
  @ArrayUnique(
    (place: BookingSeatDto | null | undefined) =>
      `${place?.row}:${place?.seat}`,
    { message: 'seats must not contain duplicates' },
  )
  @ValidateNested({ each: true })
  @Type(() => BookingSeatDto)
  seats!: BookingSeatDto[];
}
