import {
  GetObjectCommand,
  HeadObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IExternalFile } from '../../../domain/interfaces/externalFile.interface.js';
import { IExternalFileMetadata } from '../../../domain/interfaces/externalFileMetadata.interface.js';
import { createS3Client } from '../../../infrastructure/utils/s3-client.utils.js';

@Injectable()
export class FindExternalFileStorageService {
  private s3Client?: S3Client;

  constructor(private readonly configService: ConfigService) {}

  private getS3Client() {
    this.s3Client ??= createS3Client(this.configService);
    return this.s3Client;
  }

  async findFileUserMetadataInS3(
    name_file: string,
  ): Promise<IExternalFileMetadata> {
    try {
      const command = new HeadObjectCommand({
        Bucket: this.configService.get('BUCKET_NAME_USER'),
        Key: name_file,
      });
      const response = await this.getS3Client().send(command);

      return {
        mimeType: response.ContentType ?? 'application/octet-stream',
        size: response.ContentLength ?? 0,
      };
    } catch (error: any) {
      console.log(error);

      if (
        error.name === 'NotFound' ||
        error.$metadata?.httpStatusCode === 404
      ) {
        throw new NotFoundException('Archivo no encontrado en Cloudflare');
      }

      throw new InternalServerErrorException(
        'Error al consultar los metadatos del archivo',
      );
    }
  }

  async findFileStoreMetadataInS3(
    name_file: string,
  ): Promise<IExternalFileMetadata> {
    try {
      const command = new HeadObjectCommand({
        Bucket: this.configService.get('BUCKET_NAME_STORE'),
        Key: name_file,
      });

      const response = await this.getS3Client().send(command);

      return {
        mimeType: response.ContentType ?? 'application/octet-stream',
        size: response.ContentLength ?? 0,
      };
    } catch (error: any) {
      console.log(error);

      if (
        error.name === 'NotFound' ||
        error.$metadata?.httpStatusCode === 404
      ) {
        throw new NotFoundException('Archivo no encontrado en Cloudflare');
      }

      throw new InternalServerErrorException(
        'Error al consultar los metadatos del archivo',
      );
    }
  }

  async findFileOrganizationMetadataInS3(
    name_file: string,
  ): Promise<IExternalFileMetadata> {
    try {
      const command = new HeadObjectCommand({
        Bucket: this.configService.get('BUCKET_NAME_ORGANIZATION'),
        Key: name_file,
      });

      const response = await this.getS3Client().send(command);

      return {
        mimeType: response.ContentType ?? 'application/octet-stream',
        size: response.ContentLength ?? 0,
      };
    } catch (error: any) {
      console.log(error);

      if (
        error.name === 'NotFound' ||
        error.$metadata?.httpStatusCode === 404
      ) {
        throw new NotFoundException('Archivo no encontrado en Cloudflare');
      }

      throw new InternalServerErrorException(
        'Error al consultar los metadatos del archivo',
      );
    }
  }

  async findFileInS3(
    name_file: string,
    bucketName?: string,
  ): Promise<IExternalFile> {
    try {
      const command = new GetObjectCommand({
        Bucket:
          bucketName ??
          this.configService.getOrThrow<string>('BUCKET_NAME_USER'),
        Key: name_file,
      });

      const response = await this.getS3Client().send(command);

      const stream = response.Body as NodeJS.ReadableStream;
      const chunks: Buffer[] = [];
      for await (const chunk of stream) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      const buffer = Buffer.concat(chunks);

      return {
        buffer,
        mimeType: response.ContentType ?? 'application/octet-stream',
        size: buffer.length,
      };
    } catch (error: any) {
      console.log(error);
      if (
        error.name === 'NoSuchKey' ||
        error.name === 'NotFound' ||
        error.$metadata?.httpStatusCode === 404
      ) {
        throw new NotFoundException('Archivo no encontrado en Cloudflare');
      }
      throw new InternalServerErrorException(
        'Error en hacer la consulta de buscar el archivo',
      );
    }
  }
}
