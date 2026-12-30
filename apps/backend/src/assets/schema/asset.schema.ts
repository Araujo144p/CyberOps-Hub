import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

import { AssetType } from '../enums/asset-type.enum';
import { AssetCriticality } from '../enums/asset-criticality.enum';
import { AssetStatus } from '../enums/asset-status.enum';

export type AssetDocument = HydratedDocument<Asset>;

@Schema({ 
    timestamps: true,
    optimisticConcurrency: true
})
export class Asset {
    @Prop({ required: true, trim: true})  
    name: string;

    @Prop({ trim: true })
    description?: string;

    @Prop({ enum: AssetType, type: String, required: true })
    type: AssetType;

    @Prop({ enum: AssetCriticality, type: String, required: true })
    criticality: AssetCriticality;

    @Prop({ enum: AssetStatus, type: String, required: true, default: AssetStatus.ACTIVE })
    status: AssetStatus;

    @Prop({ trim: true })
    ipAddress?: string;

    @Prop({ trim: true })
    hostname?: string;

    @Prop({ trim: true, uppercase: true })
    macAddress?: string;

    @Prop({ type: Types.ObjectId, ref: 'User', required: true })
    createdBy: Types.ObjectId;

    @Prop({ type: Types.ObjectId, ref: 'User' })
    ownerId?: Types.ObjectId;

    @Prop({ type: Types.ObjectId, ref: 'User' })
    updatedBy?: Types.ObjectId;

    @Prop({ trim: true })
    location?: string;

    @Prop({ trim: true })
    department?: string;
}

export const AssetSchema = SchemaFactory.createForClass(Asset);