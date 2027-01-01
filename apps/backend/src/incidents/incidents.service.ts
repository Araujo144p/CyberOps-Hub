import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel, InjectConnection } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import type { Connection } from 'mongoose';

import { CreateIncidentDto } from './dto/create-incident.dto/create-incident.dto';
import {
  Incident,
  IncidentDocument,
} from './schemas/incident.schema';
import { AuditRequestMetadata } from '../audit/interfaces/audit-request-metadata.interface';
import { AuditService } from '../audit/audit.service';
import { UpdateIncidentDto } from './dto/update-incident-dto/update-incident.dto';

@Injectable()
export class IncidentsService {
  constructor(
    @InjectModel(Incident.name)
    private readonly incidentModel: Model<IncidentDocument>,

    @InjectConnection()
    private readonly connection: Connection,

    private readonly auditService: AuditService
  ) {}

  async create(
    dto: CreateIncidentDto,
    userId: string,
    metadata: AuditRequestMetadata
  ) {
    const session = await this.connection.startSession();

    try{
      const createdIncident = await session.withTransaction(async () => {
        const incident = new this.incidentModel({ ...dto })

        await incident.save({ session })

        await this.auditService.log(
          {
            actorId: new Types.ObjectId(userId),
            action: "INCIDENT_CREATED",
            resourceType: "INCIDENT",
            resourceId: incident._id,
            after: incident.toObject() as unknown as Record<string, unknown>,
            ipAddress: metadata.ipAddress,
            userAgent: metadata.userAgent,
          },
          session
        )

        return incident
      });

      return createdIncident;
    }
    finally{
      await session.endSession();
    }
  }

  async findAll() {
    return this.incidentModel
      .find()
      .sort({ createdAt: -1 })
      .exec();
  }


  async updateIncident(
    id: string,
    userId: string,
    dto: UpdateIncidentDto,
    metadata: AuditRequestMetadata,
  ) {

    const { version, ...updateData } = dto

    if (Object.keys(updateData).length === 0) {
      throw new BadRequestException('At least one field must be updated');
    }

    if(!Types.ObjectId.isValid(id)){
      throw new BadRequestException('Invalid incident ID');
    }

    const session = await this.connection.startSession();

    try{
      const updatedIncident = await session.withTransaction(async() => {
        const incident = await this.incidentModel
        .findById(id)
        .session(session)
        .exec();

        if(!incident){
          throw new NotFoundException("incident not found");
        }

        if(incident.__v !== version){
          throw new ConflictException('Incident has been modified by another user. Please reload and try again.')
        }

        const before = incident.toObject() as unknown as Record<string, unknown>

        incident.set({
          ...updateData,
        })

        await incident.save({session});

        await this.auditService.log(
          {
            actorId: new Types.ObjectId(userId),
            action: 'INCIDENT_UPDATED',
            resourceType: 'INCIDENT',
            resourceId: incident._id,
            before,
            after: incident.toObject() as unknown as Record<string, unknown>,
            ipAddress: metadata.ipAddress,
            userAgent: metadata.userAgent,
          },
          session
        )

        return incident;
      });

      if(!updatedIncident){
        throw new NotFoundException('Incident not found')
      }

      return updatedIncident
    }
    finally{
      await session.endSession();
    }
  }


  async findById(id: string){
    if(!Types.ObjectId.isValid(id)){
      throw new BadRequestException('Invalid incident ID');
    }

    const incident = await this.incidentModel
    .findById(id)
    .exec();

    if(!incident){
      throw new NotFoundException('Incident not found');
    }

    return incident;
  }
  
}
