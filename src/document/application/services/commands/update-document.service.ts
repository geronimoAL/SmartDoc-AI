import { Injectable } from '@nestjs/common';
import { basename, join } from 'node:path';
import { DocumentAdapter } from '../../../infrastructure/adapters/document.adapter';
import {
  DocumentPdfFile,
  removeDocumentPdf,
  saveDocumentPdf,
} from '../../../infrastructure/utils/document.utils';
import { FindDocumentByIdService } from '../queries/find-document-by-id.service';

@Injectable()
export class UpdateDocumentService {
  constructor(
    private readonly documentAdapter: DocumentAdapter,
    private readonly findDocumentByIdService: FindDocumentByIdService,
  ) {}

  async execute(id: number, file: DocumentPdfFile) {
    const savedFile = await saveDocumentPdf(file);
    const existing = await this.findDocumentByIdService
      .findById(id)
      .catch(async (error) => {
        await removeDocumentPdf(savedFile.path);
        throw error;
      });

    const updated = await this.documentAdapter
      .updateFile(
        id,
        savedFile.filename,
        savedFile.originalName,
        file.mimetype,
      )
      .catch(async (error) => {
        await removeDocumentPdf(savedFile.path);
        throw error;
      });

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
}
