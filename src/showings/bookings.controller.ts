import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { Booking, ShowingSeat } from './entities/booking.entity';

@ApiTags('bookings')
@Controller()
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get('bookings')
  @ApiOkResponse({ type: [Booking] })
  findAll(): Promise<Booking[]> {
    return this.bookingsService.findAll();
  }

  @Post('showings/:id/bookings')
  @ApiCreatedResponse({ type: Booking })
  @ApiBadRequestResponse({ description: 'Invalid or duplicate seats' })
  @ApiNotFoundResponse({ description: 'Showing not found' })
  @ApiConflictResponse({ description: 'At least one seat is already booked' })
  create(
    @Param('id') id: string,
    @Body() dto: CreateBookingDto,
  ): Promise<Booking> {
    return this.bookingsService.create(id, dto);
  }

  @Get('showings/:id/bookings')
  @ApiOkResponse({ type: [Booking] })
  @ApiNotFoundResponse({ description: 'Showing not found' })
  findForShowing(@Param('id') id: string): Promise<Booking[]> {
    return this.bookingsService.findForShowing(id);
  }

  @Get('showings/:id/seats')
  @ApiOkResponse({ type: [ShowingSeat] })
  @ApiNotFoundResponse({ description: 'Showing not found' })
  listSeats(@Param('id') id: string): Promise<ShowingSeat[]> {
    return this.bookingsService.listSeats(id);
  }

  @Delete('bookings/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({ description: 'Booking cancelled' })
  @ApiNotFoundResponse({ description: 'Booking not found' })
  remove(@Param('id') id: string): Promise<void> {
    return this.bookingsService.remove(id);
  }
}
