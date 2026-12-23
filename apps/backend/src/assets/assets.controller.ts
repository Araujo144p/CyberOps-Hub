import { Body, Controller, Post, UseGuards, Req, Get, Param, BadRequestException, Patch } from '@nestjs/common';

import { AssetsService } from './assets.service';
import { CreateAssetDto } from './dto/create-asset.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator/roles.decorator';
import { UserRole } from '../auth/enums/user-role.enum/user-role.enum';
import { Types } from 'mongoose';
import { UpdateAssetDto } from './dto/update-asset.dto';
import { Request } from 'express';

@Controller('assets')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AssetsController {
  constructor(private readonly assetsService: AssetsService) {}

  @Post()
  @Roles(UserRole.ADMINISTRADOR)
  create(
    @Body() createAssetDto: CreateAssetDto,
    @Req() request: Request & {
      user: {
        userId: string;
        email: string;
        role: string;
      };
    },
  ) {
    const metadata = {
      ipAddress: request.ip,
      userAgent: request.headers['user-agent']
    }

    return this.assetsService.create(
      createAssetDto,
      request.user.userId,
      metadata
    );
  }

  @Get()
  @Roles(UserRole.ADMINISTRADOR, UserRole.SUPERVISOR, UserRole.ANALISTA)
  findAll() {
    return this.assetsService.findAll();
  }

  @Get(':id')
  @Roles(UserRole.ADMINISTRADOR, UserRole.SUPERVISOR, UserRole.ANALISTA)
  findById(
    @Param('id') id: string,
  ) {
    if(!Types.ObjectId.isValid(id)){
        throw new BadRequestException('Invalid asset ID');
    }
    return this.assetsService.findById(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMINISTRADOR)
  update(
    @Param('id') id: string,
    @Body() updateAssetDto: UpdateAssetDto,
    @Req() request: Request & {
      user: {
        userId: string;
        email: string;
        role: string;
      };
    }
  ) {
    if(!Types.ObjectId.isValid(id)){
        throw new BadRequestException('Invalid asset ID');
    }

    const metadata = {
      ipAddress: request.ip,
      userAgent: request.headers['user-agent']
    }

    return this.assetsService.findByIdAndUpdate(id, updateAssetDto, request.user.userId, metadata);
  }

}