import { Injectable, NotFoundException, ForbiddenException} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { User, UserDocument } from '../auth/schemas/user.schema/user.schema';
import { AuditService } from '../audit/audit.service';
import { UserRole } from '../auth/enums/user-role.enum/user-role.enum';


@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    private readonly auditService: AuditService,
  ) {}

  async findAll() {
    const users = await this.userModel
      .find()
      .select('_id name email role createdAt')
      .sort({ createdAt: -1 })
      .exec();

    return users.map((user) => ({
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    }));
  }

  async findById(id: string) {
    const user = await this.userModel
      .findById(id)
      .select('_id name email role createdAt')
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
      };
  }

  async uptateUserRole(id: string, role: string, currentUserId: string) {
    if(id === currentUserId) {
      throw new ForbiddenException('You cannot change your own role');
    }

    const existingUser = await this.userModel.findById(id).exec();
    
    if (!existingUser) {
      throw new NotFoundException(`User not found`);
    }
     
    const previousRole = existingUser.role;

    const user = await this.userModel.findByIdAndUpdate(
      id,
      { role },
      { returnDocument: 'after', runValidators: true }
    )
    .select('_id name email role createdAt')
    .exec();

    if (!user) {
      throw new NotFoundException(`User not found`);
    }
    
    await this.auditService.log({
      actorId: new Types.ObjectId(currentUserId),
      action: 'USER_UPDATE_ROLE',
      resourceType: 'USER',
      resourceId: user._id,
      before: { role: previousRole },
      after: { role: user.role },
    })


    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    };
  }
}