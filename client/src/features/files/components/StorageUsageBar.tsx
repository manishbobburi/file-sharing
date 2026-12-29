import { HardDrive } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { STORAGE_QUOTA_BYTES } from '@/config/constants';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { formatBytes } from '@/lib/utils';

export function StorageUsageBar() {
  const { user } = useAuth();
  const usedBytes = user?.storageUsedBytes ?? 0;
  const limitBytes = user?.storageLimitBytes ?? STORAGE_QUOTA_BYTES;
  const percent = Math.min(100, Math.round((usedBytes / limitBytes) * 100));

  return (
    <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
      <HardDrive className="size-3.5 shrink-0" />
      <span className="whitespace-nowrap">
        {formatBytes(usedBytes)} / {formatBytes(limitBytes)}
      </span>
      <Progress value={percent} className="h-1.5 w-20 sm:w-28" />
    </div>
  );
}
