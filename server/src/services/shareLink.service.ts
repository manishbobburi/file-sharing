import {
  EXPIRY_MAP,
  ExpiryOption,
  URL_EXPIRIES,
} from '../config/constants.js';
import { env } from '../config/env.js';
import { IFile } from '../models/file.model.js';
import { IShareLink } from '../models/shareLink.model.js';
import { fileRepository } from '../repositories/file.repository.js';
import { shareLinkRepository } from '../repositories/shareLink.repository.js';
import { ShareLinkStatus } from '../types/index.js';
import { ApiError } from '../utils/apiError.js';
import { isPreviewableExtension } from '../utils/fileValidation.js';
import { generateShareToken } from '../utils/token.js';
import { storageService } from './storage.service.js';

export interface ShareLinkDto {
  id: string;
  fileId: string;
  token: string;
  publicUrl: string;
  status: ShareLinkStatus;
  expiresAt: string | null;
  revokedAt: string | null;
  downloadCount: number;
  lastAccessedAt: string | null;
  createdAt: string;
}

export interface PublicSharedFileDto {
  name: string;
  sizeBytes: number;
  mimeType: string;
  extension: string;
  isPreviewable: boolean;
  expiresAt: string | null;
}

function deriveShareStatus(link: IShareLink): ShareLinkStatus {
  if (link.revokedAt !== null) {
    return 'revoked';
  }
  if (link.expiresAt !== null && link.expiresAt.getTime() < Date.now()) {
    return 'expired';
  }
  return 'active';
}

function buildPublicUrl(token: string): string {
  return `${env.FRONTEND_URL.replace(/\/$/, '')}/s/${token}`;
}

function toShareLinkDto(link: IShareLink): ShareLinkDto {
  return {
    id: link._id.toString(),
    fileId: link.fileId.toString(),
    token: link.token,
    publicUrl: buildPublicUrl(link.token),
    status: deriveShareStatus(link),
    expiresAt: link.expiresAt ? link.expiresAt.toISOString() : null,
    revokedAt: link.revokedAt ? link.revokedAt.toISOString() : null,
    downloadCount: link.downloadCount,
    lastAccessedAt: link.lastAccessedAt
      ? link.lastAccessedAt.toISOString()
      : null,
    createdAt: link.createdAt.toISOString(),
  };
}

async function resolveActiveShare(
  token: string
): Promise<{ link: IShareLink; file: IFile }> {
  const link = await shareLinkRepository.findByToken(token);
  if (!link) {
    throw ApiError.notFound('Share link not found', 'SHARE_LINK_NOT_FOUND');
  }

  const status = deriveShareStatus(link);
  if (status === 'revoked' || status === 'expired') {
    throw ApiError.gone(
      'This share link has expired or been revoked',
      'SHARE_LINK_GONE'
    );
  }

  const file = await fileRepository.findById(link.fileId.toString());
  if (!file || file.status !== 'ready') {
    throw ApiError.notFound('Shared file not found', 'FILE_NOT_FOUND');
  }

  return { link, file };
}

export const shareLinkService = {
  async createShareLink(
    ownerId: string,
    fileId: string,
    expiresIn: ExpiryOption
  ): Promise<{ shareLink: ShareLinkDto }> {
    const file = await fileRepository.findOwnedById(fileId, ownerId, 'ready');
    if (!file) {
      throw ApiError.notFound('File not found', 'FILE_NOT_FOUND');
    }

    const durationMs = EXPIRY_MAP[expiresIn];
    const expiresAt =
      durationMs === null ? null : new Date(Date.now() + durationMs);

    const shareLink = await shareLinkRepository.create({
      fileId,
      ownerId,
      token: generateShareToken(),
      expiresAt,
    });

    return { shareLink: toShareLinkDto(shareLink) };
  },

  async listShareLinks(
    ownerId: string,
    fileId: string
  ): Promise<ShareLinkDto[]> {
    const file = await fileRepository.findOwnedById(fileId, ownerId, 'ready');
    if (!file) {
      throw ApiError.notFound('File not found', 'FILE_NOT_FOUND');
    }

    const links = await shareLinkRepository.listByFileAndOwner(fileId, ownerId);
    return links.map(toShareLinkDto);
  },

  async revokeShareLink(ownerId: string, linkId: string): Promise<void> {
    const link = await shareLinkRepository.findByIdAndOwner(linkId, ownerId);
    if (!link) {
      throw ApiError.notFound('Share link not found', 'SHARE_LINK_NOT_FOUND');
    }

    if (link.revokedAt === null) {
      await shareLinkRepository.revokeById(linkId);
    }
  },

  async getPublicMetadata(token: string): Promise<PublicSharedFileDto> {
    const { link, file } = await resolveActiveShare(token);
    return {
      name: file.originalName,
      sizeBytes: file.sizeBytes,
      mimeType: file.mimeType,
      extension: file.extension,
      isPreviewable: isPreviewableExtension(file.extension),
      expiresAt: link.expiresAt ? link.expiresAt.toISOString() : null,
    };
  },

  async getPublicPreviewUrl(token: string): Promise<{ url: string }> {
    const { file } = await resolveActiveShare(token);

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

  async getPublicDownloadUrl(token: string): Promise<{ url: string }> {
    const { link, file } = await resolveActiveShare(token);

    await shareLinkRepository.incrementDownloadCount(link._id.toString());

    const url = await storageService.createDownloadUrl({
      key: file.storageKey,
      fileName: file.originalName,
      expiresInSeconds: URL_EXPIRIES.DOWNLOAD_GET_SECONDS,
    });

    return { url };
  },
};
