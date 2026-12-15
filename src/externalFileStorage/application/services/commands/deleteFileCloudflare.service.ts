import { DeleteObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createS3Client } from '../../../infrastructure/utils/s3-client.utils';

@Injectable()
export class DeleteFileCloudflareService {
  private s3Client?: S3Client;

  constructor(private readonly configService: ConfigService) {}

  private getS3Client() {
    this.s3Client ??= createS3Client(this.configService);
    return this.s3Client;
  }

  async delete(nameFile: string, bucketName?: string): Promise<void> {
    try {
      const command = new DeleteObjectCommand({
        Bucket:
          bucketName ??
          this.configService.getOrThrow<string>('BUCKET_NAME_USER'),
        Key: nameFile,
      });

      await this.getS3Client().send(command);
    } catch (error: any) {
      console.error(error);

      throw new InternalServerErrorException(
        'Error al eliminar el archivo de Cloudflare',
      );
    }
  }
}
