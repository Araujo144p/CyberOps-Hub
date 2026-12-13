import { Controller, Get, Query, UseGuards } from '@nestjs/common';

import { AuditService } from './audit.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator/roles.decorator';
import { UserRole } from '../auth/enums/user-role.enum/user-role.enum';
import { AuditLogQueryDto } from './dto/audit-log-query.dto';

@Controller('audit-logs')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  @Roles(UserRole.SUPERVISOR, UserRole.ADMINISTRADOR)
  findAll(
    @Query() query: AuditLogQueryDto
  ) {
    return this.auditService.findAll(query.page, query.limit);
  }
}