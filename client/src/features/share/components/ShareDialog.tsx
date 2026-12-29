import { Link2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { ExpiryOption } from '@/config/constants';
import { FileItem } from '@/features/files/types/files.types';
import { useCreateShareLink } from '../hooks/useCreateShareLink';
import { ExpirySelect } from './ExpirySelect';
import { ShareLinkList } from './ShareLinkList';

interface ShareDialogProps {
  file: FileItem | null;
  onOpenChange: (open: boolean) => void;
}

export function ShareDialog({ file, onOpenChange }: ShareDialogProps) {
  const [expiresIn, setExpiresIn] = useState<ExpiryOption>('7d');
  const createMutation = useCreateShareLink();

  const handleCreate = () => {
    if (!file) return;
    createMutation.mutate({ fileId: file.id, expiresIn });
  };

  return (
    <Dialog open={Boolean(file)} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden sm:max-w-lg">
        <DialogHeader className="min-w-0">
          <DialogTitle className="truncate pr-6">
            Share &ldquo;{file?.originalName}&rdquo;
          </DialogTitle>
          <DialogDescription>
            Anyone with an active link can view and download this file.
          </DialogDescription>
        </DialogHeader>

        <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
          <ExpirySelect
            value={expiresIn}
            onValueChange={setExpiresIn}
            disabled={createMutation.isPending}
          />
          <Button
            onClick={handleCreate}
            disabled={createMutation.isPending}
            className="sm:flex-1"
          >
            <Link2 className="mr-1.5 size-4" />
            {createMutation.isPending ? 'Creating...' : 'Create Share Link'}
          </Button>
        </div>

        <Separator />

        <div className="min-w-0 space-y-2">
          <h3 className="text-xs font-medium text-muted-foreground">
            Existing Links
          </h3>
          {file && <ShareLinkList fileId={file.id} />}
        </div>
      </DialogContent>
    </Dialog>
  );
}
