import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AssetsService } from './assets.service';
import { AssetsController } from './assets.controller';
import { Asset, AssetSchema } from './schema/asset.schema';
import { AuthModule } from '../auth/auth.module';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [
    AuthModule,
    MongooseModule.forFeature([{ name: Asset.name, schema: AssetSchema }]),
    AuditModule
  ],
  providers: [AssetsService],
  controllers: [AssetsController]
})
export class AssetsModule {}
