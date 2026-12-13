import { Types } from 'mongoose';

export class CreateAuditLogDto {
  actorId!: Types.ObjectId;

  action!: string;

  resourceType!: string;

  resourceId!: Types.ObjectId;

  before?: Record<string, unknown> | null;

  after?: Record<string, unknown> | null;

  ipAddress?: string;

  userAgent?: string;
}