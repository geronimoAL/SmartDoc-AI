import { Injectable } from '@nestjs/common';

import {
  Registry,
  Counter,
  Histogram,
  collectDefaultMetrics,
} from '@prometheus-io/client';

@Injectable()
export class MetricsService {

  private readonly registry = new Registry();

  readonly httpRequests = new Counter({
    name: 'http_requests_total',
    help: 'Total de peticiones HTTP',
    labelNames: ['method', 'route', 'status_code'],
    registers: [this.registry],
  });

  readonly httpDuration = new Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duracion de las peticiones HTTP',
    labelNames: ['method', 'route'],
    registers: [this.registry],
    buckets: [0.05, 0.1, 0.25, 0.5, 1, 2, 5],
  });

  constructor() {
    collectDefaultMetrics({
      register: this.registry,
    });
  }

  async getMetrics(): Promise<string> {
    return this.registry.metrics();
  }

  get contentType(): string {
    return this.registry.contentType;
  }
}



