import { Module } from '@nestjs/common';
import { providers } from './metrics.provider';
import { MetricsService } from './application/services/queries/metrics.service';
import { MetricsController } from './application/controllers/metrics.controller';
import { MetricsInterceptor } from 'src/common/interceptors/metrics.interceptor';
import { APP_INTERCEPTOR } from '@nestjs/core';


@Module({
  controllers: [MetricsController],
  imports: [],
  providers: [
      ...providers, 
      {
      provide: APP_INTERCEPTOR,
      useClass: MetricsInterceptor,
      },],
  exports: [MetricsService],
})
export class MetricsModule {}
