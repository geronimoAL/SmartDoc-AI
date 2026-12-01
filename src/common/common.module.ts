import { Module } from '@nestjs/common';
import { ErrorService } from './services/error.service';

@Module({
  controllers: [ ],
  imports: [
  ],
  providers: [ ErrorService],
  exports: [ErrorService],
})
export class CommonModule {}
