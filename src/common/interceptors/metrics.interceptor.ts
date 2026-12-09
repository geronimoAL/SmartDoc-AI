
import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';

import { Observable, tap } from 'rxjs';
import { MetricsService } from 'src/metrics/application/services/queries/metrics.service';

@Injectable()
export class MetricsInterceptor implements NestInterceptor {
  constructor(private readonly metrics: MetricsService) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<any> {

    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    // Evitamos registrar el propio endpoint de métricas.
    if (request.route?.path === '/metrics') {
      return next.handle();
    }

    const method = request.method;
    const route = request.route?.path ?? 'unknown';

    const end = this.metrics.httpDuration.startTimer({
      method,
      route,
    });

    return next.handle().pipe(
      tap({
        finalize: () => {
          this.metrics.httpRequests.inc({
            method,
            route,
            status_code: String(response.statusCode),
          });

          end();
        },
      }),
    );
  }
}
