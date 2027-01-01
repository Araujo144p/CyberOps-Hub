import { PartialType } from "@nestjs/mapped-types";
import { CreateIncidentDto } from "../create-incident.dto/create-incident.dto";

import { IsInt, Min } from 'class-validator';

export class UpdateIncidentDto extends PartialType(CreateIncidentDto) {
    @IsInt()
    @Min(0)
    version!: number;
}