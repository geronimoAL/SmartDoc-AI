import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentAdapter } from '../../../infrastructure/adapters/document.adapter';
import { DeleteFileCloudflareService } from '../../../../externalFileStorage/application/services/commands/deleteFileCloudflare.service';
import { UploadFileCloudflareService } from '../../../../externalFileStorage/application/services/commands/uploadFileCloudflare.service';
import {
  DocumentPdfFile,
  getDocumentBucketName,
  prepareDocumentPdf,
  removeDocumentPdf,
  saveDocumentPdf,
  isProductionEnvironment,
} from '../../../infrastructure/utils/document.utils';

@Injectable()
export class CreateDocumentService {
  constructor(
    private readonly documentAdapter: DocumentAdapter,
    private readonly uploadFileService: UploadFileCloudflareService,
    private readonly deleteFileService: DeleteFileCloudflareService,
    private readonly configService: ConfigService,
  ) {}

  async execute(file: DocumentPdfFile) {
    if (!isProductionEnvironment(this.configService)) {
      const savedFile = await saveDocumentPdf(file);

      try {
        return await this.documentAdapter.create(
          savedFile.filename,
          savedFile.originalName,
          file.mimetype,
        );
      } catch (error) {
        await removeDocumentPdf(savedFile.path);
        throw error;
      }
    }

    const bucketName = getDocumentBucketName(this.configService);
    const preparedFile = prepareDocumentPdf(file);
    await this.uploadFileService.execute(
      file.buffer,
      preparedFile.filename,
      file.mimetype,
      bucketName,
    );

    try {
      return await this.documentAdapter.create(
        preparedFile.filename,
        preparedFile.originalName,
        file.mimetype,
      );
    } catch (error) {
      await this.deleteFileService.delete(preparedFile.filename, bucketName);
      throw error;
    }
  }
}
