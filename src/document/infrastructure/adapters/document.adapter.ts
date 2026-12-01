import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class DocumentAdapter {
  constructor(private readonly prismaService: PrismaService) {}

  findAllWithoutPagination() {
    return this.prismaService.document.all();
  }
}