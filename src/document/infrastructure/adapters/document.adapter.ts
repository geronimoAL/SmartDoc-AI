import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class DocumentAdapter {
  constructor(private readonly prismaService: PrismaService) {}

  findAllWithoutPagination() {
    return this.prismaService.document.all();
  }

  create(name: string) {
    return this.prismaService.document.create({ name });
  }

  findById(id: number) {
    return this.prismaService.document.where({ id }).first();
  }

  updateName(id: number, name: string) {
    return this.prismaService.document
      .where({ id })
      .select('id', 'name')
      .update({ name });
  }
}
