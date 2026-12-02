import { BadRequestException, Injectable } from '@nestjs/common';
import { DocumentAdapter } from '../../../infrastructure/adapters/document.adapter';

@Injectable()
export class FindDocumentByIdService {
  constructor(private readonly documentAdapter: DocumentAdapter) {}

  async findById(id: number) {
    const document = await this.documentAdapter.findById(id);
    if (!document) {
      throw new BadRequestException('No se encontró documento con ese id');
    }
    return document;
  }
}
