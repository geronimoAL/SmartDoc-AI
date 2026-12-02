import { BadRequestException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';

export interface DocumentPdfFile {
  originalname: string;
  buffer: Buffer;
}

const uploadDirectory = join(process.cwd(), 'uploads', 'document');

export async function saveDocumentPdf(file: DocumentPdfFile) {
  if (!file.buffer.subarray(0, 1024).includes(Buffer.from('%PDF-'))) {
    throw new BadRequestException(
      'El contenido del archivo no es un PDF válido',
    );
  }

  await mkdir(uploadDirectory, { recursive: true });

  const originalName = basename(file.originalname).replace(
    /[^a-zA-Z0-9._-]/g,
    '_',
  );
  const filename = `${randomUUID()}-${originalName}`;
  const path = join(uploadDirectory, filename);

  await writeFile(path, file.buffer, { flag: 'wx' });
  return { filename, path };
}

export async function removeDocumentPdf(path: string) {
  try {
    await unlink(path);
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      return;
    }

    throw error;
  }
}
