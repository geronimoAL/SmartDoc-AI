import { Module } from '@nestjs/common';
import { DocumentController } from './application/controllers/document.controller';
import { providers } from './document.provider';

@Module({
  controllers: [DocumentController],
  imports: [],
  providers,
  exports: [],
})
export class DocumentModule {}
