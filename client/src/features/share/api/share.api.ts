import axios from 'axios';
import { env } from '@/config/env';
import { ExpiryOption } from '@/config/constants';
import { apiClient } from '@/lib/axios';
import { ApiSuccessResponse } from '@/types';
import {
  CreateShareLinkResponseData,
  PublicSharedFile,
  PublicUrlResponseData,
  ShareLink,
} from '../types/share.types';

const publicClient = axios.create({
  baseURL: env.API_URL,
  headers: { 'Content-Type': 'application/json' },
});

export const shareApi = {
  async createShareLink(
    fileId: string,
    expiresIn: ExpiryOption
  ): Promise<ShareLink> {
    const res = await apiClient.post<
      ApiSuccessResponse<CreateShareLinkResponseData>
    >(`/files/${fileId}/share-links`, { expiresIn });
    return res.data.data.shareLink;
  },

  async listShareLinks(fileId: string): Promise<ShareLink[]> {
    const res = await apiClient.get<ApiSuccessResponse<ShareLink[]>>(
      `/files/${fileId}/share-links`
    );
    return res.data.data;
  },

  async revokeShareLink(linkId: string): Promise<void> {
    await apiClient.delete(`/share-links/${linkId}`);
  },

  async getPublicMetadata(token: string): Promise<PublicSharedFile> {
    const res = await publicClient.get<ApiSuccessResponse<PublicSharedFile>>(
      `/public/shared/${token}`
    );
    return res.data.data;
  },

  async getPublicPreviewUrl(token: string): Promise<string> {
    const res = await publicClient.get<
      ApiSuccessResponse<PublicUrlResponseData>
    >(`/public/shared/${token}/preview-url`);
    return res.data.data.url;
  },

  async getPublicDownloadUrl(token: string): Promise<string> {
    const res = await publicClient.post<
      ApiSuccessResponse<PublicUrlResponseData>
    >(`/public/shared/${token}/download-url`);
    return res.data.data.url;
  },
};
