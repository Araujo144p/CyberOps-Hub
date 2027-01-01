import { BadRequestException, Body, Controller, Get, Param, Patch, Post, Req, UseGuards} from '@nestjs/common';
import { CreateIncidentDto } from './dto/create-incident.dto/create-incident.dto';
import { IncidentsService } from './incidents.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard/jwt-auth.guard';

import { RolesGuard } from '../auth/guards/roles.guard/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator/roles.decorator'; 
import { UserRole } from '../auth/enums/user-role.enum/user-role.enum';
import { Request } from 'express';
import { UpdateIncidentDto } from './dto/update-incident-dto/update-incident.dto';
import { Types } from 'mongoose';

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
  create(
    @Body() dto: CreateIncidentDto,
    @Req() request: Request & {
      user: {
        userId: string;
      }
    }  
  ) {
    const metadata = {
      ipAddress: request.ip,
      userAgent: request.headers['user-agent']
    }
    return this.incidentsService.create(dto, request.user.userId, metadata);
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

  @Patch(':id')
  @Roles(
    UserRole.ADMINISTRADOR,
    UserRole.ANALISTA,
    UserRole.SUPERVISOR
  )
  update(
    @Param('id') id: string,
    @Body() updateIncidentDto: UpdateIncidentDto,
    @Req() request: Request & {
      user: {
        userId: string
      }
    }
  ){
    const metadata = {
      ipAddress: request.ip,
      userAgent: request.headers['user-agent']
    }

    return this.incidentsService.updateIncident(id, request.user.userId, updateIncidentDto, metadata)
  }

  @Get(':id')
  @Roles(
    UserRole.ADMINISTRADOR,
    UserRole.ANALISTA,
    UserRole.SUPERVISOR
  )
  findById(
    @Param('id') id: string
  ){
    return this.incidentsService.findById(id)
  }
}
