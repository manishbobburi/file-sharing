import crypto from 'node:crypto';
import {
  MAX_FILE_SIZE_BYTES,
  STORAGE_QUOTA_BYTES,
  URL_EXPIRIES,
} from '../config/constants.js';
import { IFile } from '../models/file.model.js';
import { fileRepository } from '../repositories/file.repository.js';
import { shareLinkRepository } from '../repositories/shareLink.repository.js';
import { userRepository } from '../repositories/user.repository.js';
import { PaginationParams } from '../types/index.js';
import { ApiError } from '../utils/apiError.js';
import {
  extractExtension,
  isAllowedFileType,
  isPreviewableExtension,
  sanitizeFileName,
  verifyMagicBytes,
} from '../utils/fileValidation.js';
import { storageService } from './storage.service.js';

export interface FileDto {
  id: string;
  originalName: string;
  mimeType: string;
  extension: string;
  sizeBytes: number;
  status: string;
  isPreviewable: boolean;
  createdAt: string;
  updatedAt: string;
}

function toFileDto(file: IFile): FileDto {
  return {
    id: file._id.toString(),
    originalName: file.originalName,
    mimeType: file.mimeType,
    extension: file.extension,
    sizeBytes: file.sizeBytes,
    status: file.status,
    isPreviewable: isPreviewableExtension(file.extension),
    createdAt: file.createdAt.toISOString(),
    updatedAt: file.updatedAt.toISOString(),
  };
}

async function cleanupFailedUpload(fileId: string, storageKey: string): Promise<void> {
  await Promise.allSettled([
    storageService.deleteObject(storageKey),
    fileRepository.deleteById(fileId),
  ]);
}

export const fileService = {
  async createPendingFile(
    ownerId: string,
    input: { fileName: string; mimeType: string; sizeBytes: number }
  ): Promise<{
    file: FileDto;
    upload: {
      url: string;
      method: 'PUT';
      headers: Record<string, string>;
      expiresInSeconds: number;
    };
  }> {
    if (input.sizeBytes > MAX_FILE_SIZE_BYTES) {
      throw ApiError.payloadTooLarge(
        'File exceeds maximum allowed size of 20 MB',
        'FILE_TOO_LARGE'
      );
    }

    const sanitizedName = sanitizeFileName(input.fileName);
    const extension = extractExtension(sanitizedName);

    if (!extension || !isAllowedFileType(extension, input.mimeType)) {
      throw ApiError.badRequest(
        'File type or extension is not allowed',
        'INVALID_FILE_TYPE'
      );
    }

    const user = await userRepository.findById(ownerId);
    if (!user) {
      throw ApiError.notFound('User not found', 'USER_NOT_FOUND');
    }

    if (user.storageUsedBytes + input.sizeBytes > STORAGE_QUOTA_BYTES) {
      throw ApiError.payloadTooLarge(
        'Storage quota of 100 MB exceeded',
        'QUOTA_EXCEEDED'
      );
    }

    const storageKey = `users/${ownerId}/${crypto.randomUUID()}.${extension}`;

    const fileDoc = await fileRepository.create({
      ownerId,
      originalName: sanitizedName,
      storageKey,
      mimeType: input.mimeType,
      extension,
      sizeBytes: input.sizeBytes,
      status: 'pending',
    });

    const uploadUrl = await storageService.createUploadUrl({
      key: storageKey,
      contentType: input.mimeType,
      contentLength: input.sizeBytes,
      expiresInSeconds: URL_EXPIRIES.UPLOAD_PUT_SECONDS,
    });

    return {
      file: toFileDto(fileDoc),
      upload: {
        url: uploadUrl,
        method: 'PUT',
        headers: {
          'Content-Type': input.mimeType,
        },
        expiresInSeconds: URL_EXPIRIES.UPLOAD_PUT_SECONDS,
      },
    };
  },

  async completeUpload(
    ownerId: string,
    fileId: string
  ): Promise<{ file: FileDto }> {
    const file = await fileRepository.findOwnedById(fileId, ownerId, 'pending');
    if (!file) {
      throw ApiError.notFound('Pending upload not found', 'FILE_NOT_FOUND');
    }

    const head = await storageService.headObject(file.storageKey);
    if (!head) {
      await fileRepository.deleteById(fileId);
      throw ApiError.badRequest('Upload not found in storage', 'UPLOAD_NOT_FOUND');
    }

    const normalizedDeclaredMime =
      file.mimeType.toLowerCase().split(';')[0]?.trim() ?? '';
    const normalizedActualMime =
      head.contentType.toLowerCase().split(';')[0]?.trim() ?? '';

    if (
      head.contentLength <= 0 ||
      head.contentLength > MAX_FILE_SIZE_BYTES ||
      head.contentLength !== file.sizeBytes ||
      normalizedActualMime !== normalizedDeclaredMime
    ) {
      await cleanupFailedUpload(fileId, file.storageKey);
      throw ApiError.badRequest(
        'Uploaded file metadata does not match declared size or type',
        'UPLOAD_VERIFICATION_FAILED'
      );
    }

    const headerBytes = await storageService.getObjectRange(file.storageKey);
    const isValidMagic = await verifyMagicBytes(headerBytes, file.extension);
    if (!isValidMagic) {
      await cleanupFailedUpload(fileId, file.storageKey);
      throw ApiError.badRequest(
        'File content does not match declared file type',
        'INVALID_FILE_CONTENT'
      );
    }

    const updatedUser = await userRepository.incrementStorageIfWithinQuota(
      ownerId,
      head.contentLength,
      STORAGE_QUOTA_BYTES
    );

    if (!updatedUser) {
      await cleanupFailedUpload(fileId, file.storageKey);
      throw ApiError.payloadTooLarge(
        'Storage quota of 100 MB exceeded',
        'QUOTA_EXCEEDED'
      );
    }

    const readyFile = await fileRepository.markReady(fileId, head.contentLength);
    if (!readyFile) {
      await userRepository.decrementStorage(ownerId, head.contentLength);
      throw ApiError.notFound('Pending upload not found', 'FILE_NOT_FOUND');
    }

    return { file: toFileDto(readyFile) };
  },

  async listFiles(
    ownerId: string,
    pagination: PaginationParams
  ): Promise<{ items: FileDto[]; total: number }> {
    const { items, total } = await fileRepository.listReadyByOwner(
      ownerId,
      pagination
    );
    return {
      items: items.map(toFileDto),
      total,
    };
  },

  async getPreviewUrl(ownerId: string, fileId: string): Promise<{ url: string }> {
    const file = await fileRepository.findOwnedById(fileId, ownerId, 'ready');
    if (!file) {
      throw ApiError.notFound('File not found', 'FILE_NOT_FOUND');
    }

    if (!isPreviewableExtension(file.extension)) {
      throw ApiError.badRequest(
        'Preview is only supported for images and PDFs',
        'PREVIEW_NOT_SUPPORTED'
      );
    }

    const url = await storageService.createPreviewUrl({
      key: file.storageKey,
      contentType: file.mimeType,
      expiresInSeconds: URL_EXPIRIES.PREVIEW_GET_SECONDS,
    });

    return { url };
  },

  async getDownloadUrl(
    ownerId: string,
    fileId: string
  ): Promise<{ url: string }> {
    const file = await fileRepository.findOwnedById(fileId, ownerId, 'ready');
    if (!file) {
      throw ApiError.notFound('File not found', 'FILE_NOT_FOUND');
    }

    const url = await storageService.createDownloadUrl({
      key: file.storageKey,
      fileName: file.originalName,
      expiresInSeconds: URL_EXPIRIES.DOWNLOAD_GET_SECONDS,
    });

    return { url };
  },

  async deleteFile(ownerId: string, fileId: string): Promise<void> {
    const file = await fileRepository.findOwnedById(fileId, ownerId);
    if (!file) {
      throw ApiError.notFound('File not found', 'FILE_NOT_FOUND');
    }

    // Delete R2 object first; if that fails, do not remove DB records
    await storageService.deleteObject(file.storageKey);
    await shareLinkRepository.deleteAllByFileId(fileId);
    await fileRepository.deleteById(fileId);

    if (file.status === 'ready') {
      await userRepository.decrementStorage(ownerId, file.sizeBytes);
    }
  },
};
