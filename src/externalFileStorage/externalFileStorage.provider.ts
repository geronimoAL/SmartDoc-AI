import { FindExternalFileStorageService } from './application/services/queries/find-externalFileStorage.service.js';
import { UploadFileCloudflareService } from './application/services/commands/uploadFileCloudflare.service.js';
import { DeleteFileCloudflareService } from './application/services/commands/deleteFileCloudflare.service.js';

export const providers = [
  FindExternalFileStorageService,
  UploadFileCloudflareService,
  DeleteFileCloudflareService,
];
