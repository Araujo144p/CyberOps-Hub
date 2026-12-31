import { Controller, UseGuards, Get, Param, BadRequestException, Patch, Body, Req} from '@nestjs/common';

import { UsersService } from './users.service';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator/roles.decorator';
import { UserRole } from '../auth/enums/user-role.enum/user-role.enum';
import { Types } from 'mongoose';
import { UpdateUserRoleDto } from './dto/update-user-role.dto';
import { Request } from 'express';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
  ) {}

  @Get()
  @Roles(UserRole.ADMINISTRADOR)
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  @Roles(UserRole.ADMINISTRADOR)
  findById(@Param('id') id: string) {
    if(!Types.ObjectId.isValid(id)){
        throw new BadRequestException('Invalid user ID');
    }

    return this.usersService.findById(id);
  }

  @Patch(':id/role/')
  @Roles(UserRole.ADMINISTRADOR)
  updateUserRole(
    @Param('id') id: string,
    @Body() dto: UpdateUserRoleDto,
    @Req() request: Request & {
      user: {
        userId: string;
        email: string;
        role: string;
      };  
    }
  ) {
    if(!Types.ObjectId.isValid(id)){
        throw new BadRequestException('Invalid user ID');
    }

    const metadata = {
      ipAddress: request.ip,
      userAgent: request.headers['user-agent']
    }

    return this.usersService.updateRole(id, dto, request.user.userId, metadata);
    
  }
}

