import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectModel, InjectConnection } from '@nestjs/mongoose';
import { Model, Types, Connection, ClientSession } from 'mongoose';

import { Asset } from './schema/asset.schema';
import { CreateAssetDto } from './dto/create-asset.dto';
import { UpdateAssetDto } from './dto/update-asset.dto';
import { AuditService } from '../audit/audit.service';
import { AuditRequestMetadata } from '../audit/interfaces/audit-request-metadata.interface';

@Injectable()
export class AssetsService {
  constructor(
    @InjectModel(Asset.name)
    private readonly assetModel: Model<Asset>,

    @InjectConnection()
    private readonly connection: Connection,

    private readonly auditService: AuditService,
  ) {}

  async create(createAssetDto: CreateAssetDto, userId: string, metadata: AuditRequestMetadata) {
    const session = await this.connection.startSession();

    try{
      let createdAsset: Asset | null = null;

      await session.withTransaction(async () => {
        const asset = new this.assetModel({
          ...createAssetDto,
          createdBy: userId
        });

        await asset.save({ session })

        await this.auditService.log(
          {
            actorId: new Types.ObjectId(userId),
            action: "ASSET_CREATED",
            resourceType: "ASSET",
            resourceId: asset._id,
            after: asset.toObject() as unknown as Record<string, unknown>,
            ipAddress: metadata.ipAddress,
            userAgent: metadata.userAgent,
          },
          session,
        );

        createdAsset = asset;
      });

      return createdAsset;
    }
    finally{
      await session.endSession();
    }
    
  }

  async findAll() {
    return this.assetModel.find().sort({ createdAt: -1 }).exec();
  }

  async findById(id: string) {
    const asset = await this.assetModel
    .findById(id)
    .exec();
    
    if (!asset) {
      throw new NotFoundException(`Asset not found`);
    }
    return asset;
  }

  async findByIdAndUpdate( //<______
    id: string, 
    updateAssetDto: UpdateAssetDto,
    userId: string,
    metadata: AuditRequestMetadata,
  ) {

    const session = await this.connection.startSession();
    
    const { version, ...updateData } = updateAssetDto;

    if (Object.keys(updateData).length === 0) {
      await session.endSession();
      throw new BadRequestException('At least one field must be updated');
    } 

    try{
      let updatedAsset: Asset | null = null;

      await session.withTransaction(async () =>{
        const asset = await this.assetModel
          .findById(id)
          .session(session)
          .exec();

        if(!asset){
          throw new NotFoundException('Asset not found');
        }

        if (asset.__v !== version) { 
          throw new ConflictException('Asset has been modified by another user. Please reload and try again.');
        } 

        const before = asset.toObject() as unknown as Record<string, unknown>;

        asset.set({
          ...updateData,
          updatedBy: userId
        })

        await asset.save({session});

        await this.auditService.log(
        {
          actorId: new Types.ObjectId(userId),
          action: 'ASSET_UPDATED',
          resourceType: 'ASSET',
          resourceId: asset._id,
          before,
          after: asset.toObject() as unknown as Record<string, unknown>,
          ipAddress: metadata.ipAddress,
          userAgent: metadata.userAgent,
        },
          session,
        );

        updatedAsset = asset;
      })
      
      return updatedAsset
    }
    finally{
      await session.endSession();
    }
  }
}