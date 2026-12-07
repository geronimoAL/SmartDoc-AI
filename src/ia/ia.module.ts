import { Module } from '@nestjs/common';
import { providers } from './ia.provider';
import { IaService } from './application/services/general/ia.service';
import { IaController } from './application/controllers/ia.controller';

@Module({
  controllers: [IaController],
  imports: [],
  providers,
  exports: [IaService],
})
export class IaModule {}
