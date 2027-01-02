import { Types } from 'mongoose';

export class CreateAuditLogDto {
  actorId!: Types.ObjectId | null;

  action!: string;

  resourceType!: string;

  resourceId!: Types.ObjectId | null;
  
  targetIdentifier?: string;

  before?: Record<string, unknown> | null;

  after?: Record<string, unknown> | null;

  ipAddress?: string;

  userAgent?: string;
}