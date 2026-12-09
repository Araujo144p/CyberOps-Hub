import { Body, Controller, Get, Post, UseGuards} from '@nestjs/common';
import { CreateIncidentDto } from './dto/create-incident.dto/create-incident.dto';
import { IncidentsService } from './incidents.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard/jwt-auth.guard';

import { RolesGuard } from '../auth/guards/roles.guard/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator/roles.decorator'; 
import { UserRole } from '../auth/enums/user-role.enum/user-role.enum';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('incidents')
export class IncidentsController {
  constructor(
    private readonly incidentsService: IncidentsService,
  ) {}

  @Post()
  @Roles(
    UserRole.ADMINISTRADOR,
    UserRole.ANALISTA,
    UserRole.SUPERVISOR
  )
  create(@Body() dto: CreateIncidentDto) {
    return this.incidentsService.create(dto);
  }

  @Get()
  @Roles(
    UserRole.ADMINISTRADOR,
    UserRole.ANALISTA,
    UserRole.SUPERVISOR
  )
  findAll() {
    return this.incidentsService.findAll();
  }
}
