import { Injectable } from '@nestjs/common';
import { DocumentAdapter } from '../../../infrastructure/adapters/document.adapter';

@Injectable()
export class FindAllDocumentService {
  constructor(private readonly documentAdapter: DocumentAdapter) {}

  async execute() {
    return this.documentAdapter.findAllWithoutPagination();
  }
}
