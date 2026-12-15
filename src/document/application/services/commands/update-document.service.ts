import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { basename, join } from 'node:path';
import { DocumentAdapter } from '../../../infrastructure/adapters/document.adapter';
import { DeleteFileCloudflareService } from '../../../../externalFileStorage/application/services/commands/deleteFileCloudflare.service';
import { UploadFileCloudflareService } from '../../../../externalFileStorage/application/services/commands/uploadFileCloudflare.service';
import {
  DocumentPdfFile,
  getDocumentBucketName,
  isProductionEnvironment,
  prepareDocumentPdf,
  removeDocumentPdf,
  saveDocumentPdf,
} from '../../../infrastructure/utils/document.utils';
import { FindDocumentByIdService } from '../queries/find-document-by-id.service';

@Injectable()
export class UpdateDocumentService {
  constructor(
    private readonly documentAdapter: DocumentAdapter,
    private readonly findDocumentByIdService: FindDocumentByIdService,
    private readonly uploadFileService: UploadFileCloudflareService,
    private readonly deleteFileService: DeleteFileCloudflareService,
    private readonly configService: ConfigService,
  ) {}

  async execute(id: number, file: DocumentPdfFile) {
    const existing = await this.findDocumentByIdService.findById(id);
    if (!isProductionEnvironment(this.configService)) {
      const savedFile = await saveDocumentPdf(file);
      let updated: unknown;

      try {
        updated = await this.documentAdapter.updateFile(
          id,
          savedFile.filename,
          savedFile.originalName,
          file.mimetype,
        );
      } catch (error) {
        await removeDocumentPdf(savedFile.path);
        throw error;
      }

      if (
        existing.name !== '.' &&
        existing.name !== '..' &&
        existing.name === basename(existing.name)
      ) {
        await removeDocumentPdf(
          join(process.cwd(), 'uploads', 'document', existing.name),
        );
      }

      return updated;
    }

    const bucketName = getDocumentBucketName(this.configService);
    const preparedFile = prepareDocumentPdf(file);

    await this.uploadFileService.execute(
      file.buffer,
      preparedFile.filename,
      file.mimetype,
      bucketName,
    );

    let updated: unknown;
    try {
      updated = await this.documentAdapter.updateFile(
        id,
        preparedFile.filename,
        preparedFile.originalName,
        file.mimetype,
      );
    } catch (error) {
      await this.deleteFileService.delete(preparedFile.filename, bucketName);
      throw error;
    }

    if (
      existing.name !== '.' &&
      existing.name !== '..' &&
      existing.name === basename(existing.name)
    ) {
      await this.deleteFileService.delete(existing.name, bucketName);
      await removeDocumentPdf(
        join(process.cwd(), 'uploads', 'document', existing.name),
      );
    }

    return updated;
  }
}
