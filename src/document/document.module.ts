import { Module } from '@nestjs/common';
import { DocumentController } from './application/controllers/document.controller';
import { providers } from './document.provider';
import { IaModule } from '../ia/ia.module';

@Module({
  controllers: [DocumentController],
  imports: [IaModule],
  providers,
  exports: [],
})
export class DocumentModule {}
