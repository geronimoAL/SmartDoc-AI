import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createS3Client } from '../../../infrastructure/utils/s3-client.utils';

@Injectable()
export class UploadFileCloudflareService {
  private s3Client?: S3Client;

  constructor(private readonly configService: ConfigService) {}

  private getS3Client() {
    this.s3Client ??= createS3Client(this.configService);
    return this.s3Client;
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

      await this.getS3Client().send(command);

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
