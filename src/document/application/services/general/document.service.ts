import {
  BadRequestException,
  InternalServerErrorException,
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
  isProductionEnvironment,
  removeDocumentPdf,
  saveDocumentPdf,
} from '../../../infrastructure/utils/document.utils';
import { CreateDocumentService } from '../commands/create-document.service';
import { UpdateDocumentService } from '../commands/update-document.service';
import { FindAllDocumentService } from '../queries/find-all-document.service';
import { FindAllDocumentTypesService } from '../queries/find-all-document-types.service';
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
    private readonly findAllDocumentTypesService: FindAllDocumentTypesService,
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

  async create(file: DocumentPdfFile) {
    try {
      const text = await convertPdfBufferToText(file.buffer);
      // console.log('Texto completo extraído del documento (POST):\n', text);
      const documentType = await this.classifyDocumentType(text);

      const document = await this.createDocumentService.execute(file);
      return this.addDocumentType(document, documentType);
    } catch (error) {
      if (!(error instanceof Error)) {
        throw error;
      }

      this.errorService.handleError(error);
    }
  }

  async update(id: number, file: DocumentPdfFile) {
    try {
      const text = await convertPdfBufferToText(file.buffer);
      // console.log('Texto completo extraído del documento (PATCH):\n', text);
      const documentType = await this.classifyDocumentType(text);
      const document = await this.updateDocumentService.execute(id, file);
      return this.addDocumentType(document, documentType);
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

    if (!isProductionEnvironment(this.configService)) {
      const path = join(process.cwd(), 'uploads', 'document', document.name);
      return { text: await convertPdfToText(path) };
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

  private async classifyDocumentType(text: string) {
    const documentTypes = await this.findAllDocumentTypesService.execute();
    if (documentTypes.length === 0) {
      throw new InternalServerErrorException(
        'No hay tipos de documento configurados en la base de datos. Ejecuta el seed.',
      );
    }

    const classification = await this.iaService.classifyDocument(
      text,
      documentTypes.map(({ name }) => name),
    );
    return classification.response;
  }

  private addDocumentType(document: unknown, documentType: string) {
    if (
      typeof document !== 'object' ||
      document === null ||
      Array.isArray(document)
    ) {
      return { document, documentType };
    }

    return { ...document, documentType };
  }
}
