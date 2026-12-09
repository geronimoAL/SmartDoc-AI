import { Injectable } from '@nestjs/common';
import { MetricsService } from '../queries/metrics.service';
import { ErrorService } from 'src/common/services/error.service';

@Injectable()
export class MetricsApplicationService {
  
    constructor(
      private readonly metricsService: MetricsService,
      private readonly errorService: ErrorService,
    ) {}
    
    async metrics() {
    try {
      return await this.metricsService.getMetrics();
    } catch (error) {
      if (!(error instanceof Error)) {
        throw error;
      }
      this.errorService.handleError(error);
    }
  }


}
