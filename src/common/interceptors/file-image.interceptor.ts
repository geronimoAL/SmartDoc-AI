import { BadRequestException } from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { extname } from 'node:path';

const validateImageFile = (
  file: { mimetype: string },
  allowedMimeTypes: string[],
  callback: (error: Error | null, acceptFile?: boolean) => void,
) => {
  if (!allowedMimeTypes.includes(file.mimetype)) {
    return callback(
      new BadRequestException('Solo se permiten imágenes PNG, JPG/JPEG y WEBP'),
      false,
    );
  }

  callback(null, true);
};

export function FileImageUploadInterceptor(
  fieldName: string,
  allowedMimeTypes = ['image/png', 'image/jpeg', 'image/webp'],
  maxFileSize = 5 * 1024 * 1024,
) {
  return FileInterceptor(fieldName, {
    fileFilter: (req, file, callback) =>
      validateImageFile(file, allowedMimeTypes, callback),
    limits: { fileSize: maxFileSize },
  });
}

export function FilePdfUploadInterceptor(
  fieldName: string,
  maxFileSize = 50 * 1024 * 1024,
) {
  return FileInterceptor(fieldName, {
    fileFilter: (_request, file, callback) => {
      if (
        file.mimetype !== 'application/pdf' ||
        extname(file.originalname).toLowerCase() !== '.pdf'
      ) {
        return callback(
          new BadRequestException('Solo se permiten archivos PDF'),
          false,
        );
      }

      callback(null, true);
    },
    limits: { fileSize: maxFileSize, files: 1 },
  });
}

export function FilesImageUploadInterceptor(
  fieldName: string,
  maxFiles = 3,
  allowedMimeTypes = ['image/png', 'image/jpeg', 'image/webp'],
  maxFileSize = 50 * 1024 * 1024,
) {
  return FilesInterceptor(fieldName, maxFiles, {
    fileFilter: (req, file, callback) =>
      validateImageFile(file, allowedMimeTypes, callback),
    limits: { fileSize: maxFileSize, files: maxFiles },
  });
}
