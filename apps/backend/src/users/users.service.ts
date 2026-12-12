import { Injectable, NotFoundException, ForbiddenException} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { User, UserDocument } from '../auth/schemas/user.schema/user.schema';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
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

  async UptateUserRole(id: string, role: string, currentUserId: string) {
    if(id === currentUserId) {
      throw new ForbiddenException('You cannot change your own role');
    }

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

    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    };
  }
}