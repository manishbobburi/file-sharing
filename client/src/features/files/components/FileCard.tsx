import { Download, Eye, Share2, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { FileIcon } from '@/components/common/FileIcon';
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from '@/components/ui/attachment';
import { formatBytes, formatDate } from '@/lib/utils';
import { filesApi } from '../api/files.api';
import { useDeleteFile } from '../hooks/useDeleteFile';
import { FileItem } from '../types/files.types';

interface FileCardProps {
  file: FileItem;
  onPreview: (file: FileItem) => void;
  onShare?: (file: FileItem) => void;
}

export function FileCard({ file, onPreview, onShare }: FileCardProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const deleteMutation = useDeleteFile();

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const url = await filesApi.getDownloadUrl(file.id);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch {
      toast.error('Failed to get download link');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <>
      <Attachment className="w-full justify-between">
        <AttachmentMedia>
          <FileIcon extension={file.extension} className="size-4" />
        </AttachmentMedia>

        <AttachmentContent>
          <AttachmentTitle>{file.originalName}</AttachmentTitle>
          <AttachmentDescription>
            {formatBytes(file.sizeBytes)} · {file.extension.toUpperCase()} ·{' '}
            {formatDate(file.createdAt)}
          </AttachmentDescription>
        </AttachmentContent>

        <AttachmentActions className="gap-1">
          {file.isPreviewable && (
            <AttachmentAction
              title="Preview"
              aria-label={`Preview ${file.originalName}`}
              onClick={() => onPreview(file)}
            >
              <Eye className="size-4" />
            </AttachmentAction>
          )}
          <AttachmentAction
            title="Download"
            aria-label={`Download ${file.originalName}`}
            disabled={isDownloading}
            onClick={handleDownload}
          >
            <Download className="size-4" />
          </AttachmentAction>
          {onShare && (
            <AttachmentAction
              title="Share"
              aria-label={`Share ${file.originalName}`}
              onClick={() => onShare(file)}
            >
              <Share2 className="size-4" />
            </AttachmentAction>
          )}
          <AttachmentAction
            title="Delete"
            aria-label={`Delete ${file.originalName}`}
            onClick={() => setConfirmOpen(true)}
            className="text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="size-4" />
          </AttachmentAction>
        </AttachmentActions>
      </Attachment>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete file?"
        description={`"${file.originalName}" and all of its share links will be permanently deleted.`}
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          deleteMutation.mutate(file.id, {
            onSuccess: () => setConfirmOpen(false),
          });
        }}
      />
    </>
  );
}
