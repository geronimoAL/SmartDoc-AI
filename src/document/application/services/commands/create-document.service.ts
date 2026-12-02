import { Injectable } from '@nestjs/common';
import { DocumentAdapter } from '../../../infrastructure/adapters/document.adapter';
import {
  DocumentPdfFile,
  removeDocumentPdf,
  saveDocumentPdf,
} from '../../../infrastructure/utils/document.utils';

@Injectable()
export class CreateDocumentService {
  constructor(private readonly documentAdapter: DocumentAdapter) {}

  async execute(file: DocumentPdfFile) {
    const savedFile = await saveDocumentPdf(file);

    try {
      return await this.documentAdapter.create(savedFile.filename);
    } catch (error) {
      await removeDocumentPdf(savedFile.path);
      throw error;
    }
  }
}
