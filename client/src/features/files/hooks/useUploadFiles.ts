import { useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import {
  ALLOWED_TYPES,
  MAX_CONCURRENT_UPLOADS,
  MAX_FILE_SIZE_BYTES,
} from '@/config/constants';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { formatBytes } from '@/lib/utils';
import { ApiErrorResponse } from '@/types';
import { filesApi } from '../api/files.api';
import { UploadQueueItemState } from '../types/files.types';

function getExtension(fileName: string): string {
  const parts = fileName.split('.');
  if (parts.length < 2) return '';
  return (parts.pop() ?? '').toLowerCase();
}

function validateFileClientSide(
  file: File,
  extension: string
): string | null {
  if (file.size <= 0) {
    return 'File is empty';
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `Exceeds max size (${formatBytes(MAX_FILE_SIZE_BYTES)})`;
  }
  const allowedMimes = ALLOWED_TYPES[extension];
  if (!allowedMimes) {
    return `File type .${extension || '?'} is not allowed`;
  }
  if (file.type && !allowedMimes.includes(file.type)) {
    return `MIME type ${file.type} is not allowed for .${extension}`;
  }
  return null;
}

export function useUploadFiles() {
  const [queue, setQueue] = useState<UploadQueueItemState[]>([]);
  const queryClient = useQueryClient();
  const { refreshUser } = useAuth();

  const updateItem = useCallback(
    (localId: string, patch: Partial<UploadQueueItemState>) => {
      setQueue((prev) =>
        prev.map((item) =>
          item.localId === localId ? { ...item, ...patch } : item
        )
      );
    },
    []
  );

  const uploadSingleFile = useCallback(
    async (item: UploadQueueItemState) => {
      const mimeType =
        item.file.type || ALLOWED_TYPES[item.extension]?.[0] || 'application/octet-stream';

      try {
        updateItem(item.localId, { status: 'uploading', progress: 0 });

        const { file: pendingFile, upload } = await filesApi.createFile({
          fileName: item.file.name,
          mimeType,
          sizeBytes: item.file.size,
        });

        await filesApi.putToR2(
          upload.url,
          item.file,
          upload.headers,
          (percent) => {
            updateItem(item.localId, { progress: percent });
          }
        );

        updateItem(item.localId, { status: 'verifying', progress: 100 });
        await filesApi.completeFile(pendingFile.id);

        updateItem(item.localId, { status: 'done', progress: 100 });
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ['files'] }),
          refreshUser(),
        ]);
      } catch (err) {
        const axiosErr = err as AxiosError<ApiErrorResponse>;
        const message =
          axiosErr.response?.data?.message ||
          (err instanceof Error ? err.message : 'Upload failed');

        updateItem(item.localId, { status: 'failed', error: message });
        toast.error(`${item.file.name}: ${message}`);
      }
    },
    [queryClient, refreshUser, updateItem]
  );

  const enqueueFiles = useCallback(
    (fileList: FileList | File[]) => {
      const files = Array.from(fileList);
      if (files.length === 0) return;

      const newItems: UploadQueueItemState[] = files.map((file) => {
        const extension = getExtension(file.name);
        const validationError = validateFileClientSide(file, extension);

        return {
          localId: crypto.randomUUID(),
          file,
          extension,
          status: validationError ? 'failed' : 'queued',
          progress: 0,
          error: validationError ?? undefined,
        };
      });

      setQueue((prev) => [...newItems, ...prev]);

      const validItems = newItems.filter((item) => item.status === 'queued');
      if (validItems.length === 0) return;

      const runPool = async () => {
        let cursor = 0;
        const worker = async () => {
          while (cursor < validItems.length) {
            const nextItem = validItems[cursor];
            cursor += 1;
            if (nextItem) {
              await uploadSingleFile(nextItem);
            }
          }
        };

        const workers = Array.from(
          { length: Math.min(MAX_CONCURRENT_UPLOADS, validItems.length) },
          () => worker()
        );
        await Promise.all(workers);
      };

      void runPool();
    },
    [uploadSingleFile]
  );

  const removeQueueItem = useCallback((localId: string) => {
    setQueue((prev) => prev.filter((item) => item.localId !== localId));
  }, []);

  const clearCompleted = useCallback(() => {
    setQueue((prev) =>
      prev.filter((item) => item.status !== 'done' && item.status !== 'failed')
    );
  }, []);

  return {
    queue,
    enqueueFiles,
    removeQueueItem,
    clearCompleted,
  };
}
