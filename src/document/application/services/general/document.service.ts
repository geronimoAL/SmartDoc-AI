import { Injectable } from '@nestjs/common';
import { FindAllDocumentService } from '../queries/find-all-document.service';
import { ErrorService } from 'src/common/services/error.service';

@Injectable()
export class DocumentService {
   
  constructor(
    private readonly findAllDocumentService: FindAllDocumentService,
    private readonly errorService: ErrorService,
  ) {}
  
  async all() {
    try {
      return await this.findAllDocumentService.execute();
    } catch (error:any) {
      this.errorService.handleError(error);
    }
  }
}
