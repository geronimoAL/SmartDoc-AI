import { ErrorService } from 'src/common/services/error.service';
import { DocumentService } from './application/services/general/document.service';
import { FindAllDocumentService } from './application/services/queries/find-all-document.service';
import { DocumentAdapter } from './infrastructure/adapters/document.adapter';

export const providers = [
  DocumentAdapter,
  FindAllDocumentService,
  DocumentService,
  ErrorService
];
