export interface FileItem {
  id: string;
  originalName: string;
  mimeType: string;
  extension: string;
  sizeBytes: number;
  status: 'pending' | 'ready';
  isPreviewable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFilePayload {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}

export interface CreateFileResponseData {
  file: FileItem;
  upload: {
    url: string;
    method: 'PUT';
    headers: Record<string, string>;
    expiresInSeconds: number;
  };
}

export interface CompleteFileResponseData {
  file: FileItem;
}

export interface PresignedUrlResponseData {
  url: string;
}

export type UploadStatus =
  | 'queued'
  | 'uploading'
  | 'verifying'
  | 'done'
  | 'failed';

export interface UploadQueueItemState {
  localId: string;
  file: File;
  extension: string;
  status: UploadStatus;
  progress: number;
  error?: string;
}
