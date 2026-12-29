import axios from 'axios';
import { apiClient } from '@/lib/axios';
import { ApiSuccessResponse, PaginatedData } from '@/types';
import {
  CompleteFileResponseData,
  CreateFilePayload,
  CreateFileResponseData,
  FileItem,
  PresignedUrlResponseData,
} from '../types/files.types';

export const filesApi = {
  async createFile(
    payload: CreateFilePayload
  ): Promise<CreateFileResponseData> {
    const res = await apiClient.post<
      ApiSuccessResponse<CreateFileResponseData>
    >('/files', payload);
    return res.data.data;
  },

  // Plain axios call: never send our Bearer token or interceptors to R2
  async putToR2(
    url: string,
    file: File,
    headers: Record<string, string>,
    onProgress: (percent: number) => void
  ): Promise<void> {
    await axios.put(url, file, {
      headers,
      onUploadProgress: (event) => {
        if (!event.total) return;
        const percent = Math.round((event.loaded * 100) / event.total);
        onProgress(percent);
      },
    });
  },

  async completeFile(fileId: string): Promise<CompleteFileResponseData> {
    const res = await apiClient.post<
      ApiSuccessResponse<CompleteFileResponseData>
    >(`/files/${fileId}/complete`);
    return res.data.data;
  },

  async listFiles(
    page = 1,
    limit = 20
  ): Promise<PaginatedData<FileItem>> {
    const res = await apiClient.get<ApiSuccessResponse<PaginatedData<FileItem>>>(
      '/files',
      { params: { page, limit } }
    );
    return res.data.data;
  },

  async getPreviewUrl(fileId: string): Promise<string> {
    const res = await apiClient.get<
      ApiSuccessResponse<PresignedUrlResponseData>
    >(`/files/${fileId}/preview-url`);
    return res.data.data.url;
  },

  async getDownloadUrl(fileId: string): Promise<string> {
    const res = await apiClient.get<
      ApiSuccessResponse<PresignedUrlResponseData>
    >(`/files/${fileId}/download-url`);
    return res.data.data.url;
  },

  async deleteFile(fileId: string): Promise<void> {
    await apiClient.delete(`/files/${fileId}`);
  },
};
