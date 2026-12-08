import { Module } from '@nestjs/common';
import { DocumentController } from './application/controllers/document.controller';
import { providers } from './document.provider';
import { IaModule } from '../ia/ia.module';
import { ExternalFileStorageModule } from '../externalFileStorage/externalFileStorage.module';

@Module({
  controllers: [DocumentController],
  imports: [IaModule, ExternalFileStorageModule],
  providers,
  exports: [],
})
export class DocumentModule {}
