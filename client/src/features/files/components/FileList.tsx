import { Cloud } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/common/EmptyState';
import { Spinner } from '@/components/common/Spinner';
import { Button } from '@/components/ui/button';
import { useFiles } from '../hooks/useFiles';
import { FileItem } from '../types/files.types';
import { FileCard } from './FileCard';
import { FilePreviewDialog } from './FilePreviewDialog';

interface FileListProps {
  onShare?: (file: FileItem) => void;
  onUploadClick?: () => void;
}

export function FileList({ onShare, onUploadClick }: FileListProps) {
  const [page, setPage] = useState(1);
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
  const { data, isLoading, isError } = useFiles(page);

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Spinner className="size-6" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-6 text-center text-sm text-destructive">
        Failed to load your files. Please try again.
      </div>
    );
  }

  const items = data?.items ?? [];
  const totalPages = data?.totalPages ?? 1;

  if (items.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <EmptyState
          icon={<Cloud className="size-5" />}
          title="Cloud Storage Empty"
          description="Upload files to your cloud storage to access them anywhere."
          action={
            onUploadClick ? (
              <Button variant="outline" size="sm" onClick={onUploadClick}>
                Upload Files
              </Button>
            ) : undefined
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {items.map((file) => (
          <FileCard
            key={file.id}
            file={file}
            onPreview={setPreviewFile}
            onShare={onShare}
          />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <span className="text-xs text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </Button>
        </div>
      )}

      <FilePreviewDialog
        file={previewFile}
        onOpenChange={(open) => {
          if (!open) setPreviewFile(null);
        }}
      />
    </div>
  );
}
