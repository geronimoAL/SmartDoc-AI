#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/27c36954201ce877a6e743de0bb4f8ad1dbb41615f844e8d074089e38eb1ca56/contract';
import startContract from '../../snapshots/27c36954201ce877a6e743de0bb4f8ad1dbb41615f844e8d074089e38eb1ca56/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/8fc0cc14b2985ed9df6335f0ea09cd70aa92cdf9c014daae0eeaf98c26d25ac7/contract';
import endContract from '../../snapshots/8fc0cc14b2985ed9df6335f0ea09cd70aa92cdf9c014daae0eeaf98c26d25ac7/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Document',
        column: col('mimeType', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Document',
        column: col('originalName', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
