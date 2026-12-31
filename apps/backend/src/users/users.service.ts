import { Injectable, NotFoundException, ForbiddenException, BadRequestException, ConflictException} from '@nestjs/common';
import { InjectModel, InjectConnection } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import type { Connection } from 'mongoose';

import { User, UserDocument } from '../auth/schemas/user.schema/user.schema';
import { AuditService } from '../audit/audit.service';
import { UpdateUserRoleDto } from './dto/update-user-role.dto';
import { AuditRequestMetadata } from '../audit/interfaces/audit-request-metadata.interface';


@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,

    @InjectConnection()
    private readonly connection: Connection,

    private readonly auditService: AuditService,
  ) {}

  async findAll() {
    const users = await this.userModel
      .find()
      .sort({ createdAt: -1 })
      .exec();

    return users.map((user) => ({
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      __v: user.__v
    }));
  }

  async findById(id: string) {
    const user = await this.userModel
      .findById(id)
      .exec();

      if (!user) {
        throw new NotFoundException(`User not found`);
      }
      
      return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        __v: user.__v
      };
  }

  async updateRole(
    id: string,
    dto: UpdateUserRoleDto,
    userId: string, 
    metadata: AuditRequestMetadata
  ) {

    if(id === userId) {
      throw new ForbiddenException('You cannot change your own role');
    }

    const session = await this.connection.startSession();

    try{
      const { role, version } = dto

      const updatedRoleUser = await session.withTransaction(async () =>{
        const user = await this.userModel
          .findById(id)
          .session(session)
          .exec();

        if(!user){
          throw new NotFoundException(`User not found`);
        }

        if(user.__v !== version){
          throw new ConflictException('User has been modified by another administrator. Please reload and try again.')
        }

        if (user.role === role) {
          throw new BadRequestException('User already has this role');
        }

        const before = user.toObject() as unknown as Record<string, unknown>;

        user.set({
          role
        })

        await user.save({ session });

        await this.auditService.log(
          {
            actorId: new Types.ObjectId(userId),
            action: 'USER_UPDATE_ROLE',
            resourceType: 'USER',
            resourceId: user._id,
            before,
            after: user.toObject() as unknown as Record<string, unknown>,
            ipAddress: metadata.ipAddress,
            userAgent: metadata.userAgent
          },
          session
        );

        return user;
      })

      if (!updatedRoleUser) {
        throw new NotFoundException('User not found');
      }
      return {
        id: updatedRoleUser._id.toString(),
        name: updatedRoleUser.name,
        email: updatedRoleUser.email,
        role: updatedRoleUser.role,
        createdAt: updatedRoleUser.createdAt,
        updatedAt: updatedRoleUser.updatedAt,
        __v: updatedRoleUser.__v,
      };
    }
    finally{
      await session.endSession(); 
    }
  }
}