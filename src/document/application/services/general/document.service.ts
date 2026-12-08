import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { basename, join } from 'node:path';
import { FindExternalFileStorageService } from '../../../../externalFileStorage/application/services/queries/find-externalFileStorage.service';
import {
  convertPdfBufferToText,
  convertPdfToText,
  DocumentPdfFile,
  getDocumentBucketName,
  removeDocumentPdf,
  saveDocumentPdf,
} from '../../../infrastructure/utils/document.utils';
import { CreateDocumentService } from '../commands/create-document.service';
import { UpdateDocumentService } from '../commands/update-document.service';
import { FindAllDocumentService } from '../queries/find-all-document.service';
import { FindDocumentByIdService } from '../queries/find-document-by-id.service';
import { ErrorService } from 'src/common/services/error.service';
import { IaService } from 'src/ia/application/services/general/ia.service';

@Injectable()
export class DocumentService {
  constructor(
    private readonly findAllDocumentService: FindAllDocumentService,
    private readonly errorService: ErrorService,
    private readonly createDocumentService: CreateDocumentService,
    private readonly updateDocumentService: UpdateDocumentService,
    private readonly findDocumentByIdService: FindDocumentByIdService,
    private readonly iaService: IaService,
    private readonly externalFileStorageService: FindExternalFileStorageService,
    private readonly configService: ConfigService,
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

  async extractText(file: DocumentPdfFile) {
    const savedFile = await saveDocumentPdf(file);

    try {
      return { text: await convertPdfToText(savedFile.path) };
    } finally {
      await removeDocumentPdf(savedFile.path);
    }
  }

  async extractTextById(id: number) {
    const document = await this.findDocumentByIdService.findById(id);
    if (document.name === '.' || document.name === '..') {
      throw new BadRequestException('El documento no tiene un archivo válido');
    }

    if (basename(document.name) !== document.name) {
      throw new BadRequestException('La ruta del documento no es válida');
    }

    try {
      const { buffer } = await this.externalFileStorageService.findFileInS3(
        document.name,
        getDocumentBucketName(this.configService),
      );
      return { text: await convertPdfBufferToText(buffer) };
    } catch (error) {
      if (!(error instanceof NotFoundException)) {
        throw error;
      }

      const path = join(process.cwd(), 'uploads', 'document', document.name);
      return { text: await convertPdfToText(path) };
    }
  }

  async askAboutDocument(id: number, prompt: string) {
    const { text } = await this.extractTextById(id);
    return this.iaService.analyzeDocument(prompt, text);
  }
}
