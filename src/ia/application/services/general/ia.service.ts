import { Injectable } from '@nestjs/common';
import { AskIaService } from '../queries/ask-ia.service';
import { AnalyzeDocumentService } from '../queries/analyze-document.service';

@Injectable()
export class IaService {
  constructor(
    private readonly askIaService: AskIaService,
    private readonly analyzeDocumentService: AnalyzeDocumentService,
  ) {}

  ask(prompt: string) {
    return this.askIaService.execute(prompt);
  }

  analyzeDocument(question: string, documentText: string) {
    return this.analyzeDocumentService.execute(question, documentText);
  }
}
