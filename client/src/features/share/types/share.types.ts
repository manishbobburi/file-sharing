import { ExpiryOption } from '@/config/constants';

export type ShareLinkStatus = 'active' | 'expired' | 'revoked';

export interface ShareLink {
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

export interface CreateShareLinkResponseData {
  shareLink: ShareLink;
}

export interface CreateShareLinkPayload {
  fileId: string;
  expiresIn: ExpiryOption;
}

export interface PublicSharedFile {
  name: string;
  sizeBytes: number;
  mimeType: string;
  extension: string;
  isPreviewable: boolean;
  expiresAt: string | null;
}

export interface PublicUrlResponseData {
  url: string;
}
