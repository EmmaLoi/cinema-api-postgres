import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreateShowingDto } from './dto/create-showing.dto';
import { ListShowingsDto } from './dto/list-showings.dto';
import {
  Showing,
  ShowingDetails,
  ShowingsPage,
} from './entities/showing.entity';
import { ShowingsService } from './showings.service';

@ApiTags('showings')
@Controller('showings')
export class ShowingsController {
  constructor(private readonly showingsService: ShowingsService) {}

  @Post()
  @ApiCreatedResponse({ type: Showing })
  @ApiBadRequestResponse({ description: 'Invalid showing data, film, or hall' })
  create(@Body() dto: CreateShowingDto): Promise<Showing> {
    return this.showingsService.create(dto);
  }

  @Get()
  @ApiOkResponse({ type: ShowingsPage })
  @ApiBadRequestResponse({ description: 'Invalid filter parameters' })
  findAll(@Query() query: ListShowingsDto): Promise<ShowingsPage> {
    return this.showingsService.findAll(query);
  }

  @Get(':id')
  @ApiOkResponse({ type: ShowingDetails })
  @ApiNotFoundResponse({ description: 'Showing not found' })
  findOne(@Param('id') id: string): Promise<ShowingDetails> {
    return this.showingsService.findDetails(id);
  }
}
