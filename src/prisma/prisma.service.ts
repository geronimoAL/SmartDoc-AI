import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { db } from './db.js';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  readonly orm = db.orm;
  //hago asi para una tabla 
  readonly document = db.orm.public.Document;
  // si quiero otra tabla seria
  // this.prismaService.orm.public.NombreDelModelo

  async onModuleInit() {
    await db.connect();
  }

  async onModuleDestroy() {
    await db.close();
  }
}
