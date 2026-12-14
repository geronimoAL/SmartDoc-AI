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

@Injectable()
export class FindExternalFileStorageService {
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

  async findFileUserMetadataInS3(
    name_file: string,
  ): Promise<IExternalFileMetadata> {
    try {
      const command = new HeadObjectCommand({
        Bucket: this.configService.get('BUCKET_NAME_USER'),
        Key: name_file,
      });
      const response = await this.s3Client.send(command);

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

      const response = await this.s3Client.send(command);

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

      const response = await this.s3Client.send(command);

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

      const response = await this.s3Client.send(command);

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
