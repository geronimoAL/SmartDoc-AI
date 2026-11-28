import { db } from '../src/prisma/db.js';

async function main() {
  const types = [
    'Factura',
    'Contrato',
    'Identificación',
    'Informe',
    'Carta',
    'Recibo',
    'Otro',
  ];

  for (const name of types) {
    await db.orm.public.DocumentType.upsert({
      create: { name },
      update: { name },
    });
  }
}

async function runSeed() {
  try {
    await main();
  } catch (error) {
    console.error('Failed to seed document types:', error);
    process.exitCode = 1;
  } finally {
    await db.close();
  }
}

void runSeed();
