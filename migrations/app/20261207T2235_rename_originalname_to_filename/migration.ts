#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/8fc0cc14b2985ed9df6335f0ea09cd70aa92cdf9c014daae0eeaf98c26d25ac7/contract';
import startContract from '../../snapshots/8fc0cc14b2985ed9df6335f0ea09cd70aa92cdf9c014daae0eeaf98c26d25ac7/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/f12e858f5f444f439f960668a1c6d4bb352d52d3ef533d8bc119b0b453d3b761/contract';
import endContract from '../../snapshots/f12e858f5f444f439f960668a1c6d4bb352d52d3ef533d8bc119b0b453d3b761/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      ...this.renameColumn({
        schema: 'public',
        table: 'Document',
        column: 'originalName',
        to: 'fileName',
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
