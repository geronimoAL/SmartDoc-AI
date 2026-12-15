import { S3Client } from '@aws-sdk/client-s3';
import { ConfigService } from '@nestjs/config';

export function createS3Client(configService: ConfigService): S3Client {
  const isProduction = configService.get<string>('PRODUCTION') === 'true';
  const environment = isProduction ? 'PRODUCTION' : 'DEVELOPMENT';
  const forcePathStyle =
    !isProduction ||
    configService.get<string>('BUCKET_FORCE_PATH_STYLE_PRODUCTION') === 'true';

  return new S3Client({
    region: configService.getOrThrow<string>(`BUCKET_REGION_${environment}`),
    endpoint: configService.getOrThrow<string>(
      `ENDPOINT_STORAGE_${environment}`,
    ),
    forcePathStyle,
    credentials: {
      accessKeyId: configService.getOrThrow<string>(
        `BUCKET_ACCESS_KEY_${environment}`,
      ),
      secretAccessKey: configService.getOrThrow<string>(
        `BUCKET_SECRET_ACCESS_KEY_${environment}`,
      ),
    },
  });
}
