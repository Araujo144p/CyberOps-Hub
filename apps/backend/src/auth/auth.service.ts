import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel, InjectConnection } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import type { Connection } from 'mongoose';

import * as bcrypt from 'bcrypt';

import { User, UserDocument } from './schemas/user.schema/user.schema';
import { RegisterDto } from './dto/register.dto/register-user.dto';
import { LoginDto } from './dto/login.dto/login.dto';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from './enums/user-role.enum/user-role.enum';
import { AuditRequestMetadata } from '../audit/interfaces/audit-request-metadata.interface';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,

    @InjectConnection()
    private readonly connection: Connection,

    private readonly jwtService: JwtService,

    private readonly auditService: AuditService
  ) {}

    
  async register(dto: RegisterDto, userId: string, metadata: AuditRequestMetadata) {
    const name = dto.name.trim();
    const email = dto.email.trim().toLowerCase();
    const password = dto.password.trim();
    
    if(Buffer.byteLength(password, 'utf-8') > 72){
      throw new BadRequestException('Password must be less than or equal to 72 bytes');
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const session = await this.connection.startSession();

    try{
      const createdUser = await session.withTransaction(async () => {
        const user = new this.userModel({ name, email, passwordHash, role: UserRole.ANALISTA })

        await user.save({ session })

        const userData = user.toObject()

        const { passwordHash: _, ...safeUserData } = userData;

        await this.auditService.log(
          {
            actorId: new Types.ObjectId(userId),
            action: "USER_REGISTERED",
            resourceType: "USER",
            resourceId: user._id,
            after: safeUserData as Record<string, unknown>,
            ipAddress: metadata.ipAddress,
            userAgent: metadata.userAgent,
          },
          session
        )

        return user
      })

      return { 
        id: createdUser._id, 
        name: createdUser.name,
        email: createdUser.email
      };
    }
    catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 11000
      ) {
        throw new ConflictException(
          'Unable to register this email.',
        );
      }
      throw error;
    }
    finally{
      await session.endSession();
    }
  }


  async login(dto: LoginDto, metadata: AuditRequestMetadata) {
    
    const email = dto.email.trim().toLowerCase();
    const password = dto.password.trim();

    if(Buffer.byteLength(password, 'utf-8') > 72){
      throw new BadRequestException('Password must be less than or equal to 72 bytes');
    }

    const user = await this.userModel.findOne({ email}).select('+passwordHash').exec();

    if(!user || !(await bcrypt.compare(password, user.passwordHash))){
      await this.auditService.log(
        {
          actorId: null,
          action: "USER_LOGIN_FAILED",
          resourceType: "USER",
          resourceId: null,
          targetIdentifier: email,
          ipAddress: metadata.ipAddress,
          userAgent: metadata.userAgent,
        }
      )
      
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.auditService.log({
      actorId: user._id,
      action: 'USER_LOGIN',
      resourceType: 'USER',
      resourceId: user._id,
      ipAddress: metadata.ipAddress,
      userAgent: metadata.userAgent,
    });

    const accessToken = await this.jwtService.signAsync({ 
        sub: user._id.toString(), 
        email: user.email 
      });

    return { 
      access_token: accessToken,
      token_type: 'Bearer',
      expires_in: 3600,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    };
  }

  async getMe (userId: string) {
    const user = await this.userModel.findById(userId).exec();

    if(!user){
      throw new UnauthorizedException('User not found or unauthorized');
    }

    return {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    };
  }

}
