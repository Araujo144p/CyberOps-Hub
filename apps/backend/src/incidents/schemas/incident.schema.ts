import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { IncidentType } from '../enums/incident-type.enum';
import { IncidentSeverity } from '../enums/incident-severity.enum';
import { IncidentStatus } from '../enums/incident-status.enum';

export type IncidentDocument = HydratedDocument<Incident>;

@Schema({ 
  timestamps: true,
  optimisticConcurrency: true  
})
export class Incident {
  @Prop({ required: true, trim: true, maxlength: 120 })
  title!: string;

  @Prop({ required: true, trim: true, maxlength: 5000 })
  description!: string;

  @Prop({ required: true, enum: IncidentType, type: String })
  type!: IncidentType;

  @Prop({ required: true, enum: IncidentSeverity, type: String })
  severity!: IncidentSeverity;

  @Prop({ required: true, trim: true, maxlength: 120 })
  affectedAsset!: string;

  @Prop({ required: true, trim: true, maxlength: 120 })
  source!: string;

  @Prop({ required: true, trim: true, maxlength: 120 })
  assignee!: string;

  @Prop({
    required: true,
    enum: IncidentStatus,
    type: String,
    default: IncidentStatus.OPEN,
  })
  status!: IncidentStatus;
}

export const IncidentSchema = SchemaFactory.createForClass(Incident);
