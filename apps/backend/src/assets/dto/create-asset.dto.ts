import { IsEnum, IsIP, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

import { AssetType } from '../enums/asset-type.enum';
import { AssetCriticality } from '../enums/asset-criticality.enum';

export class CreateAssetDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsEnum(AssetType)
  type: AssetType;

  @IsEnum(AssetCriticality)
  criticality: AssetCriticality;

  @IsOptional()
  @IsIP()
  ipAddress?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  hostname?: string;

  @IsOptional()
  @Matches(/^([0-9A-F]{2}:){5}[0-9A-F]{2}$/i)
  macAddress?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  location?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  department?: string;
}