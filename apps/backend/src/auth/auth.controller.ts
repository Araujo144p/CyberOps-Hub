import { Controller, Body, Post, Req, Get } from '@nestjs/common';

import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto/register-user.dto';
import { LoginDto } from './dto/login.dto/login.dto';

import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from './guards/jwt-auth.guard/jwt-auth.guard';
import { UserRole } from './enums/user-role.enum/user-role.enum';
import { Request } from 'express';
import { Roles } from './decorators/roles.decorator/roles.decorator';
import { RolesGuard } from './guards/roles.guard/roles.guard';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Post('register')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(
        UserRole.ADMINISTRADOR,
        UserRole.SUPERVISOR,
    )
    async register(
        @Body() dto: RegisterDto,
        @Req() request: Request & {
            user: {
                userId: string;
            }
        }
    ) {
        const metadata = {
            ipAddress: request.ip,
            userAgent: request.headers['user-agent'] || '',
        };
        return this.authService.register(dto, request.user.userId, metadata);
    }

    @Post('login')
    async login(
        @Body() dto: LoginDto,
        @Req() request: Request & {}) {
        const metadata = {
            ipAddress: request.ip,
            userAgent: request.headers['user-agent'] || '',
        };
        return this.authService.login(dto, metadata);
    }

    @Get('me') // usada para recuperar a identidade do usuário usando a sessão autenticada.
    @UseGuards(JwtAuthGuard)
    async getMe(@Req() request: Request & { user: { userId: string; email: string; role: UserRole } }) {
        return this.authService.getMe(request.user.userId);
    }
    
}
