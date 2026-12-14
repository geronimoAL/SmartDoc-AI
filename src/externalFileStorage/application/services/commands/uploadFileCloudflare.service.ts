import {
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UploadFileCloudflareService {
  private s3Client: S3Client;
  constructor(private readonly configService: ConfigService) {
    const isProduction =
      this.configService.get<string>('PRODUCTION') === 'true' ? true : false;

    const endpoint = isProduction
      ? this.configService.getOrThrow<string>('ENDPOINT_STORAGE_PRODUCTION')
      : this.configService.getOrThrow<string>('ENDPOINT_STORAGE_DEVELOPMENT');

    const accessKeyId = isProduction
      ? this.configService.getOrThrow<string>('BUCKET_ACCESS_KEY_PRODUCTION')
      : this.configService.getOrThrow<string>('BUCKET_ACCESS_KEY_DEVELOPMENT');

    const secretAccessKey = isProduction
      ? this.configService.getOrThrow<string>(
          'BUCKET_SECRET_ACCESS_KEY_PRODUCTION',
        )
      : this.configService.getOrThrow<string>(
          'BUCKET_SECRET_ACCESS_KEY_DEVELOPMENT',
        );

    const region = isProduction
      ? this.configService.getOrThrow<string>('BUCKET_REGION_PRODUCTION')
      : this.configService.getOrThrow<string>('BUCKET_REGION_DEVELOPMENT');

    this.s3Client = new S3Client({
      region: region,
      endpoint: endpoint,
      forcePathStyle: !isProduction,
      credentials: {
        accessKeyId: accessKeyId,
        secretAccessKey: secretAccessKey,
      },
    });
  }

  async execute(
    buffer: Buffer,
    nameFile: string,
    mimeType: string,
    bucketName?: string,
  ) {
    try {
      const command = new PutObjectCommand({
        Bucket:
          bucketName ??
          this.configService.getOrThrow<string>('BUCKET_NAME_USER'),
        Key: nameFile,
        Body: buffer,
        ContentType: mimeType,
      });

      await this.s3Client.send(command);

      return {
        nameFile,
        size: buffer.length,
        mimeType,
      };
    } catch (error: any) {
      console.error(error);

      throw new InternalServerErrorException(
        'No se pudo guardar el archivo. Inténtalo nuevamente en unos minutos.',
      );
    }
  }
}
