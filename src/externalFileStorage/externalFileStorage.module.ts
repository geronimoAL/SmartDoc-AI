import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { providers } from './externalFileStorage.provider.js';
import { UploadFileCloudflareService } from './application/services/commands/uploadFileCloudflare.service.js';
import { FindExternalFileStorageService } from './application/services/queries/find-externalFileStorage.service.js';
import { DeleteFileCloudflareService } from './application/services/commands/deleteFileCloudflare.service.js';

@Module({
  imports: [ConfigModule],
  providers,
  exports: [
    UploadFileCloudflareService,
    FindExternalFileStorageService,
    DeleteFileCloudflareService,
  ],
})
export class ExternalFileStorageModule {}
