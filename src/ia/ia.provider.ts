import { IaService } from './application/services/general/ia.service';
import { AskIaService } from './application/services/queries/ask-ia.service';
import { AnalyzeDocumentService } from './application/services/queries/analyze-document.service';

export const providers = [IaService, AskIaService, AnalyzeDocumentService];
