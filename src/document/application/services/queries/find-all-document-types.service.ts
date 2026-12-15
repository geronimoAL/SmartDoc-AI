import { Injectable } from '@nestjs/common';
import { DocumentAdapter } from '../../../infrastructure/adapters/document.adapter';

@Injectable()
export class FindAllDocumentTypesService {
  constructor(private readonly documentAdapter: DocumentAdapter) {}

  execute() {
    return this.documentAdapter.findAllDocumentTypes();
  }
}
