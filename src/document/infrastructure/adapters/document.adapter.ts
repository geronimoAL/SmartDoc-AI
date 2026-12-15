import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class DocumentAdapter {
  constructor(private readonly prismaService: PrismaService) {}

  findAllWithoutPagination() {
    return this.prismaService.document.all();
  }

  findAllDocumentTypes() {
    return this.prismaService.orm.public.DocumentType.all();
  }

  create(name: string, fileName: string, mimeType: string) {
    return this.prismaService.document.create({ name, fileName, mimeType });
  }

  findById(id: number) {
    return this.prismaService.document.where({ id }).first();
  }

  updateFile(id: number, name: string, fileName: string, mimeType: string) {
    return this.prismaService.document
      .where({ id })
      .select('id', 'name', 'fileName', 'mimeType')
      .update({ name, fileName, mimeType });
  }
}
