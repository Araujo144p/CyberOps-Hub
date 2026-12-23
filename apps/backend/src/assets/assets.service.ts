import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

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
    private readonly auditService: AuditService,
  ) {}

  async create(createAssetDto: CreateAssetDto, userId: string, metadata: AuditRequestMetadata) {
    const assets = await this.assetModel.create({ ...createAssetDto, createdBy: userId });

    await this.auditService.log({
      actorId: new Types.ObjectId(userId),
      action: "ASSET_CREATED",
      resourceType: "ASSET",
      resourceId: assets._id,
      after: assets.toObject() as unknown as Record<string, unknown>,
      ipAddress: metadata.ipAddress,
      userAgent: metadata.userAgent,
    })

    return assets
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

  async findByIdAndUpdate(
    id: string, 
    updateAssetDto: UpdateAssetDto,
    userId: string,
    metadata: AuditRequestMetadata,
  ) {

    const beforeAsset = await this.assetModel.findById(id).exec();

    if(!beforeAsset){
      throw new NotFoundException('Asset not found')
    }

    const asset = await this.assetModel.findByIdAndUpdate(
      id,
      {
        ...updateAssetDto,
        updatedBy: userId
      },
      {
        returnDocument: 'after',
        runValidators: true,
      },
    ).exec();

    if (!asset) {
      throw new NotFoundException('Asset not found');
    }

    await this.auditService.log({
      actorId: new Types.ObjectId(userId),
      action: "ASSET_UPDATED",
      resourceType: "ASSET",
      resourceId: asset._id,
      before: beforeAsset.toObject() as unknown as Record<string, unknown> | undefined,
      after: asset.toObject() as unknown as Record<string, unknown>,
      ipAddress: metadata.ipAddress,
      userAgent: metadata.userAgent
    })

    return asset;
  }
}