import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { db } from './db.js';

@Injectable()
export class PrismaService implements OnModuleDestroy {
  readonly orm = db.orm;
  //hago asi para una tabla 
  readonly document = db.orm.public.Document;
  // si quiero otra tabla seria
  // this.prismaService.orm.public.NombreDelModelo

  async onModuleDestroy() {
    await db.close();
  }
}
