import { useEffect, useState } from 'react';
import { Spinner } from '@/components/common/Spinner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { formatBytes } from '@/lib/utils';
import { filesApi } from '../api/files.api';
import { FileItem } from '../types/files.types';

interface FilePreviewDialogProps {
  file: FileItem | null;
  onOpenChange: (open: boolean) => void;
}

export function FilePreviewDialog({
  file,
  onOpenChange,
}: FilePreviewDialogProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      setError(null);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);

    filesApi
      .getPreviewUrl(file.id)
      .then((url) => {
        if (!cancelled) {
          setPreviewUrl(url);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Unable to load preview.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [file]);

  const isPdf = file?.extension.toLowerCase() === 'pdf';

  return (
    <Dialog open={Boolean(file)} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="truncate pr-6">
            {file?.originalName}
          </DialogTitle>
          <DialogDescription>
            {file ? `${formatBytes(file.sizeBytes)} · ${file.mimeType}` : ''}
          </DialogDescription>
        </DialogHeader>

        <div className="flex min-h-[300px] items-center justify-center overflow-hidden rounded-lg border bg-muted/30">
          {isLoading ? (
            <Spinner className="size-6" />
          ) : error ? (
            <p className="text-sm text-destructive">{error}</p>
          ) : previewUrl ? (
            isPdf ? (
              <iframe
                src={previewUrl}
                title={file?.originalName}
                className="h-[70vh] w-full"
              />
            ) : (
              <img
                src={previewUrl}
                alt={file?.originalName}
                className="max-h-[70vh] w-auto object-contain"
              />
            )
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
