import {
  BadRequestException,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FilePdfUploadInterceptor } from 'src/common/interceptors/file-image.interceptor';
import { DocumentService } from '../services/general/document.service';
import type { DocumentPdfFile } from '../../infrastructure/utils/document.utils';

@Controller('document')
export class DocumentController {
  constructor(private readonly documentService: DocumentService) {}

  @Get()
  findAll() {
    return this.documentService.all();
  }

  @Post('extract')
  @UseInterceptors(FilePdfUploadInterceptor('file'))
  extractText(@UploadedFile() file?: DocumentPdfFile) {
    if (!file) {
      throw new BadRequestException(
        'Debes adjuntar un archivo PDF en el campo "file"',
      );
    }

    return this.documentService.extractText(file);
  }

  @Post(':id/text')
  extractTextById(@Param('id', ParseIntPipe) id: number) {
    return this.documentService.extractTextById(id);
  }

  @Post()
  @UseInterceptors(FilePdfUploadInterceptor('file'))
  create(@UploadedFile() file?: DocumentPdfFile) {
    if (!file) {
      throw new BadRequestException(
        'Debes adjuntar un archivo PDF en el campo "file"',
      );
    }

    return this.documentService.create(file);
  }

  @Patch(':id')
  @UseInterceptors(FilePdfUploadInterceptor('file'))
  update(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file?: DocumentPdfFile,
  ) {
    if (!file) {
      throw new BadRequestException(
        'Debes adjuntar un archivo PDF en el campo "file"',
      );
    }

    return this.documentService.update(id, file);
  }
}
