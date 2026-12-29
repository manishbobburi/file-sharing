import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';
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
import { Progress } from '@/components/ui/progress';
import { formatBytes } from '@/lib/utils';
import { UploadQueueItemState } from '../types/files.types';

interface UploadQueueItemProps {
  item: UploadQueueItemState;
  onRemove: (localId: string) => void;
}

function mapAttachmentState(
  status: UploadQueueItemState['status']
): 'idle' | 'uploading' | 'processing' | 'error' | 'done' {
  switch (status) {
    case 'queued':
      return 'idle';
    case 'uploading':
      return 'uploading';
    case 'verifying':
      return 'processing';
    case 'failed':
      return 'error';
    case 'done':
      return 'done';
  }
}

export function UploadQueueItem({ item, onRemove }: UploadQueueItemProps) {
  const attachmentState = mapAttachmentState(item.status);

  const statusText = (() => {
    switch (item.status) {
      case 'queued':
        return `${formatBytes(item.file.size)} · Queued`;
      case 'uploading':
        return `${formatBytes(item.file.size)} · Uploading ${item.progress}%`;
      case 'verifying':
        return `${formatBytes(item.file.size)} · Verifying...`;
      case 'done':
        return `${formatBytes(item.file.size)} · Uploaded`;
      case 'failed':
        return item.error || 'Upload failed';
    }
  })();

  return (
    <Attachment state={attachmentState} className="w-full">
      <AttachmentMedia>
        {item.status === 'uploading' || item.status === 'verifying' ? (
          <Loader2 className="size-4 animate-spin" />
        ) : item.status === 'done' ? (
          <CheckCircle2 className="size-4 text-foreground" />
        ) : item.status === 'failed' ? (
          <AlertCircle className="size-4 text-destructive" />
        ) : (
          <FileIcon extension={item.extension} className="size-4" />
        )}
      </AttachmentMedia>

      <AttachmentContent>
        <AttachmentTitle>{item.file.name}</AttachmentTitle>
        <AttachmentDescription>{statusText}</AttachmentDescription>
        {(item.status === 'uploading' || item.status === 'verifying') && (
          <Progress value={item.progress} className="mt-1.5 h-1.5" />
        )}
      </AttachmentContent>

      <AttachmentActions>
        {(item.status === 'done' || item.status === 'failed') && (
          <AttachmentAction
            aria-label="Dismiss"
            onClick={() => onRemove(item.localId)}
          >
            <X className="size-3.5" />
          </AttachmentAction>
        )}
      </AttachmentActions>
    </Attachment>
  );
}
