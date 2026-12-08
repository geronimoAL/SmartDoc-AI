jest.mock('@nestjs/config', () => ({
  ConfigService: class ConfigService {},
}));
jest.mock('../../../infrastructure/adapters/document.adapter', () => ({
  DocumentAdapter: class DocumentAdapter {},
}));

import { ConfigService } from '@nestjs/config';
import { DocumentAdapter } from '../../../infrastructure/adapters/document.adapter';
import { DeleteFileCloudflareService } from '../../../../externalFileStorage/application/services/commands/deleteFileCloudflare.service';
import { UploadFileCloudflareService } from '../../../../externalFileStorage/application/services/commands/uploadFileCloudflare.service';
import { CreateDocumentService } from './create-document.service';
import { UpdateDocumentService } from './update-document.service';
import { FindDocumentByIdService } from '../queries/find-document-by-id.service';
import { DocumentPdfFile } from '../../../infrastructure/utils/document.utils';

const file: DocumentPdfFile = {
  originalname: 'report.pdf',
  mimetype: 'application/pdf',
  buffer: Buffer.from('%PDF-1.7\n'),
};

function createConfigService() {
  return {
    get: jest.fn().mockReturnValue('false'),
    getOrThrow: jest.fn().mockReturnValue('documents-development'),
  } as unknown as ConfigService;
}

describe('document S3 storage', () => {
  it('uploads the document before creating its database record', async () => {
    const calls: string[] = [];
    const upload = {
      execute: jest.fn().mockImplementation(async () => calls.push('upload')),
    };
    const adapter = {
      create: jest.fn().mockImplementation(async () => {
        calls.push('create');
        return { id: 1 };
      }),
    };
    const service = new CreateDocumentService(
      adapter as unknown as DocumentAdapter,
      upload as unknown as UploadFileCloudflareService,
      { delete: jest.fn() } as unknown as DeleteFileCloudflareService,
      createConfigService(),
    );

    await service.execute(file);

    expect(calls).toEqual(['upload', 'create']);
    expect(upload.execute).toHaveBeenCalledWith(
      file.buffer,
      expect.stringMatching(/^[\da-f-]+-report\.pdf$/i),
      file.mimetype,
      'documents-development',
    );
    expect(adapter.create).toHaveBeenCalledWith(
      expect.stringMatching(/^[\da-f-]+-report\.pdf$/i),
      'report.pdf',
      file.mimetype,
    );
  });

  it('uploads an edited document, updates its record, then removes the old S3 object', async () => {
    const calls: string[] = [];
    const upload = {
      execute: jest.fn().mockImplementation(async () => calls.push('upload')),
    };
    const adapter = {
      updateFile: jest.fn().mockImplementation(async () => {
        calls.push('update');
        return { id: 1 };
      }),
    };
    const remove = {
      delete: jest.fn().mockImplementation(async () => calls.push('delete')),
    };
    const findDocument = {
      findById: jest.fn().mockResolvedValue({ name: 'previous-document.pdf' }),
    };
    const service = new UpdateDocumentService(
      adapter as unknown as DocumentAdapter,
      findDocument as unknown as FindDocumentByIdService,
      upload as unknown as UploadFileCloudflareService,
      remove as unknown as DeleteFileCloudflareService,
      createConfigService(),
    );

    await service.execute(1, file);

    expect(calls).toEqual(['upload', 'update', 'delete']);
    expect(adapter.updateFile).toHaveBeenCalledWith(
      1,
      expect.stringMatching(/^[\da-f-]+-report\.pdf$/i),
      'report.pdf',
      file.mimetype,
    );
    expect(remove.delete).toHaveBeenCalledWith(
      'previous-document.pdf',
      'documents-development',
    );
  });
});
