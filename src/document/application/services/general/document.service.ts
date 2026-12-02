import { Injectable } from '@nestjs/common';
import { DocumentPdfFile } from '../../../infrastructure/utils/document.utils';
import { CreateDocumentService } from '../commands/create-document.service';
import { UpdateDocumentService } from '../commands/update-document.service';
import { FindAllDocumentService } from '../queries/find-all-document.service';
import { ErrorService } from 'src/common/services/error.service';

@Injectable()
export class DocumentService {
  constructor(
    private readonly findAllDocumentService: FindAllDocumentService,
    private readonly errorService: ErrorService,
    private readonly createDocumentService: CreateDocumentService,
    private readonly updateDocumentService: UpdateDocumentService,
  ) {}

  async all() {
    try {
      return await this.findAllDocumentService.execute();
    } catch (error) {
      if (!(error instanceof Error)) {
        throw error;
      }

      this.errorService.handleError(error);
    }
  }

  create(file: DocumentPdfFile) {
    try {
    return this.createDocumentService.execute(file);
    } catch (error) {
      if (!(error instanceof Error)) {
        throw error;
      }

      this.errorService.handleError(error);
    }
  }

  update(id: number, file: DocumentPdfFile) {
    try {
    return this.updateDocumentService.execute(id, file);
    } catch (error) {
      if (!(error instanceof Error)) {
        throw error;
      }

      this.errorService.handleError(error);
    }
  }
}
