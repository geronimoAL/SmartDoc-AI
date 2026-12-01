import { Controller, Get } from '@nestjs/common';
import { FindAllDocumentService } from '../services/queries/find-all-document.service';

@Controller('document')
export class DocumentController {
  constructor(private readonly findAllDocumentService: FindAllDocumentService) {}

  @Get()
  findAll() {
    return this.findAllDocumentService.execute();
  }
}
