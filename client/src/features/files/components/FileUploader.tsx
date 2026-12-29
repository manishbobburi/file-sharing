import { UploadCloud } from 'lucide-react';
import { DragEvent, RefObject, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  ALLOWED_EXTENSIONS_ACCEPT,
  MAX_FILE_SIZE_BYTES,
} from '@/config/constants';
import { cn, formatBytes } from '@/lib/utils';
import { useUploadFiles } from '../hooks/useUploadFiles';
import { UploadQueueItem } from './UploadQueueItem';

interface FileUploaderProps {
  fileInputRef?: RefObject<HTMLInputElement | null>;
}

export function FileUploader({ fileInputRef }: FileUploaderProps) {
  const internalRef = useRef<HTMLInputElement>(null);
  const inputRef = fileInputRef ?? internalRef;
  const [isDragging, setIsDragging] = useState(false);
  const { queue, enqueueFiles, removeQueueItem, clearCompleted } =
    useUploadFiles();

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files.length > 0) {
      enqueueFiles(e.dataTransfer.files);
    }
  };

  const hasClearable = queue.some(
    (item) => item.status === 'done' || item.status === 'failed'
  );

  return (
    <div className="space-y-4">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center transition-colors',
          isDragging
            ? 'border-primary bg-muted/60'
            : 'border-border hover:bg-muted/30'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ALLOWED_EXTENSIONS_ACCEPT}
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              enqueueFiles(e.target.files);
              e.target.value = '';
            }
          }}
        />
        <div className="mb-3 flex size-10 items-center justify-center rounded-full bg-muted">
          <UploadCloud className="size-5 text-muted-foreground" />
        </div>
        <p className="text-sm font-medium">
          Drop files here or click to upload
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Max {formatBytes(MAX_FILE_SIZE_BYTES)} per file · Images, PDFs, Office
          docs, TXT, CSV, ZIP
        </p>
      </div>

      {queue.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Uploads ({queue.length})
            </span>
            {hasClearable && (
              <Button
                variant="ghost"
                size="xs"
                onClick={clearCompleted}
                className="h-auto px-2 py-1 text-xs"
              >
                Clear finished
              </Button>
            )}
          </div>
          <div className="grid max-h-64 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
            {queue.map((item) => (
              <UploadQueueItem
                key={item.localId}
                item={item}
                onRemove={removeQueueItem}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
