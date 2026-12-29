import { Plus } from 'lucide-react';
import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { FileList } from '@/features/files/components/FileList';
import { StorageUsageBar } from '@/features/files/components/StorageUsageBar';
import { UploadDialog } from '@/features/files/components/UploadDialog';
import { FileItem } from '@/features/files/types/files.types';
import { ShareDialog } from '@/features/share/components/ShareDialog';

export function DashboardPage() {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [shareFile, setShareFile] = useState<FileItem | null>(null);

  return (
    <AppLayout>
      <div className="flex flex-1 flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-sm font-medium text-muted-foreground">
            Your Files
          </h2>
          <div className="flex items-center gap-4">
            <StorageUsageBar />
            <Button size="sm" onClick={() => setUploadOpen(true)}>
              <Plus className="mr-1.5 size-4" />
              Upload
            </Button>
          </div>
        </div>

        <FileList
          onShare={setShareFile}
          onUploadClick={() => setUploadOpen(true)}
        />
      </div>

      <UploadDialog open={uploadOpen} onOpenChange={setUploadOpen} />

      <ShareDialog
        file={shareFile}
        onOpenChange={(open) => {
          if (!open) setShareFile(null);
        }}
      />
    </AppLayout>
  );
}
