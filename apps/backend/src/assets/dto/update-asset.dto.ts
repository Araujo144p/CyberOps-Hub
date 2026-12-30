import { PartialType } from '@nestjs/mapped-types';
import { IsInt, Min } from 'class-validator';

import { CreateAssetDto } from './create-asset.dto';

export class UpdateAssetDto extends PartialType(CreateAssetDto) {
    @IsInt()
    @Min(0)
    version: number;
}