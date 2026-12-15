import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { execFile } from 'node:child_process';
import {
  mkdtemp,
  mkdir,
  readdir,
  unlink,
  writeFile,
  rm,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const isWindows = process.platform === 'win32';

export interface DocumentPdfFile {
  originalname: string;
  mimetype: string;
  buffer: Buffer;
}

const uploadDirectory = join(process.cwd(), 'uploads', 'document');
const popplerDirectory =
  process.env.POPPLER_BIN ??
  (isWindows ? 'C:\\Program Files\\poppler-24.08.0\\Library\\bin' : '/usr/bin');
const tesseractPath =
  process.env.TESSERACT_PATH ??
  (isWindows ? 'C:\\Program Files\\Tesseract-OCR\\tesseract.exe' : 'tesseract');
const tessdataDirectory =
  process.env.TESSDATA_DIR ??
  (process.env.LOCALAPPDATA
    ? join(process.env.LOCALAPPDATA, 'Tesseract-OCR', 'tessdata')
    : undefined);

function popplerExecutable(name: 'pdftotext' | 'pdftoppm') {
  return join(popplerDirectory, `${name}${isWindows ? '.exe' : ''}`);
}

export async function convertPdfToText(pdfPath: string): Promise<string> {
  try {
    const { stdout } = await execFileAsync(
      popplerExecutable('pdftotext'),
      ['-enc', 'UTF-8', pdfPath, '-'],
      { maxBuffer: 20 * 1024 * 1024 },
    );

    if (stdout.trim().length >= 50) {
      return stdout.trim();
    }
  } catch (error) {
    if (!(error instanceof Error)) {
      throw error;
    }
  }

  const workDirectory = await mkdtemp(join(tmpdir(), 'smart-doc-ocr-'));

  try {
    await execFileAsync(
      popplerExecutable('pdftoppm'),
      ['-png', '-gray', '-r', '400', pdfPath, join(workDirectory, 'page')],
      { maxBuffer: 20 * 1024 * 1024 },
    );

    const images = (await readdir(workDirectory))
      .filter((file) => /\.png$/i.test(file))
      .sort((left, right) =>
        left.localeCompare(right, undefined, {
          numeric: true,
          sensitivity: 'base',
        }),
      );

    if (images.length === 0) {
      throw new BadRequestException(
        'No fue posible convertir las páginas del PDF',
      );
    }

    const pages: string[] = [];
    const language = process.env.TESSERACT_LANGUAGE ?? 'spa';

    for (const image of images) {
      const { stdout } = await execFileAsync(
        tesseractPath,
        [
          join(workDirectory, image),
          'stdout',
          '-l',
          language,
          ...(tessdataDirectory ? ['--tessdata-dir', tessdataDirectory] : []),
        ],
        { maxBuffer: 20 * 1024 * 1024 },
      );
      pages.push(stdout.trim());
    }

    const text = pages.filter(Boolean).join('\n\n');
    if (!text) {
      throw new BadRequestException('No se pudo extraer texto del PDF con OCR');
    }

    return text;
  } catch (error) {
    if (error instanceof BadRequestException) {
      throw error;
    }
    throw new BadRequestException(
      'No se pudo procesar el PDF. Verifica Tesseract y Poppler',
    );
  } finally {
    await rm(workDirectory, { recursive: true, force: true });
  }
}

export async function convertPdfBufferToText(buffer: Buffer): Promise<string> {
  const workDirectory = await mkdtemp(join(tmpdir(), 'smart-doc-pdf-'));
  const pdfPath = join(workDirectory, 'document.pdf');

  try {
    await writeFile(pdfPath, buffer);
    return await convertPdfToText(pdfPath);
  } finally {
    await rm(workDirectory, { recursive: true, force: true });
  }
}

export function getDocumentBucketName(configService: ConfigService): string {
  const environment = isProductionEnvironment(configService)
    ? 'PRODUCTION'
    : 'DEVELOPMENT';

  return configService.getOrThrow<string>(`BUCKET_DOCUMENT_${environment}`);
}

export function isProductionEnvironment(configService: ConfigService) {
  return configService.get<string>('PRODUCTION') === 'true';
}

export function prepareDocumentPdf(file: DocumentPdfFile) {
  if (!file.buffer.subarray(0, 1024).includes(Buffer.from('%PDF-'))) {
    throw new BadRequestException(
      'El contenido del archivo no es un PDF válido',
    );
  }

  const originalName =
    file.originalname.split(/[\\/]/).pop() || file.originalname;
  const safeOriginalName = originalName.replace(/[^a-zA-Z0-9._-]/g, '_');
  const filename = `${randomUUID()}-${safeOriginalName}`;

  return { filename, originalName };
}

export async function saveDocumentPdf(file: DocumentPdfFile) {
  const { filename, originalName } = prepareDocumentPdf(file);
  const path = join(uploadDirectory, filename);

  await mkdir(uploadDirectory, { recursive: true });
  await writeFile(path, file.buffer, { flag: 'wx' });
  return { filename, path, originalName };
}

export async function removeDocumentPdf(path: string) {
  try {
    await unlink(path);
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'ENOENT'
    ) {
      return;
    }

    throw error;
  }
}
