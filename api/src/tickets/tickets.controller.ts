import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { TicketsService } from './tickets.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { Auth } from '../auth/decorators/auth.decorator';
import { UserData } from '../auth/decorators/user.decorator';
import { ROLES } from '../auth/constants/roles.constants';

@ApiTags('Tickets')
@Controller('tickets')
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Auth(ROLES.USER)
  @Post()
  purchase(@Body() createTicketDto: CreateTicketDto, @UserData() user: any) {
    return this.ticketsService.purchase(createTicketDto, user.userEmail);
  }

  @Auth(ROLES.USER)
  @Get('/mine')
  findMine(@UserData() user: any) {
    return this.ticketsService.findMine(user.userEmail);
  }
}