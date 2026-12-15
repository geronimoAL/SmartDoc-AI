import { ErrorService } from 'src/common/services/error.service';
import { DocumentService } from './application/services/general/document.service';
import { CreateDocumentService } from './application/services/commands/create-document.service';
import { UpdateDocumentService } from './application/services/commands/update-document.service';
import { FindDocumentByIdService } from './application/services/queries/find-document-by-id.service';
import { FindAllDocumentService } from './application/services/queries/find-all-document.service';
import { FindAllDocumentTypesService } from './application/services/queries/find-all-document-types.service';
import { DocumentAdapter } from './infrastructure/adapters/document.adapter';

export const providers = [
  DocumentAdapter,
  FindAllDocumentService,
  FindAllDocumentTypesService,
  FindDocumentByIdService,
  CreateDocumentService,
  UpdateDocumentService,
  DocumentService,
  ErrorService,
];
