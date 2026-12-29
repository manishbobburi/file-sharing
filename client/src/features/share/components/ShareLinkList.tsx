import { Ban, Link2 } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { Spinner } from '@/components/common/Spinner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';
import { useRevokeShareLink } from '../hooks/useRevokeShareLink';
import { useShareLinks } from '../hooks/useShareLinks';
import { ShareLinkStatus } from '../types/share.types';
import { CopyLinkButton } from './CopyLinkButton';

interface ShareLinkListProps {
  fileId: string;
}

function getStatusVariant(
  status: ShareLinkStatus
): 'default' | 'secondary' | 'outline' {
  switch (status) {
    case 'active':
      return 'default';
    case 'expired':
      return 'secondary';
    case 'revoked':
      return 'outline';
  }
}

export function ShareLinkList({ fileId }: ShareLinkListProps) {
  const { data: links, isLoading, isError } = useShareLinks(fileId);
  const revokeMutation = useRevokeShareLink(fileId);

  if (isLoading) {
    return (
      <div className="flex justify-center py-6">
        <Spinner className="size-5" />
      </div>
    );
  }

  if (isError) {
    return (
      <p className="py-4 text-center text-xs text-destructive">
        Failed to load share links.
      </p>
    );
  }

  if (!links || links.length === 0) {
    return (
      <EmptyState
        icon={<Link2 className="size-4" />}
        title="No share links yet"
        description="Create a link above to share this file with anyone."
      />
    );
  }

  return (
    <div className="max-h-64 min-w-0 space-y-2 overflow-y-auto">
      {links.map((link) => (
        <div
          key={link.id}
          className="flex min-w-0 items-center justify-between gap-3 rounded-lg border bg-card px-3 py-2.5 text-sm"
        >
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant={getStatusVariant(link.status)}>
                {link.status}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {link.downloadCount}{' '}
                {link.downloadCount === 1 ? 'download' : 'downloads'}
              </span>
            </div>
            <p className="truncate font-mono text-xs text-muted-foreground">
              {link.publicUrl}
            </p>
            <p className="text-xs text-muted-foreground">
              {link.expiresAt
                ? `Expires ${formatDate(link.expiresAt)}`
                : 'Never expires'}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {link.status === 'active' && (
              <>
                <CopyLinkButton url={link.publicUrl} />
                <Button
                  variant="ghost"
                  size="icon-xs"
                  title="Revoke link"
                  aria-label="Revoke share link"
                  disabled={revokeMutation.isPending}
                  onClick={() => revokeMutation.mutate(link.id)}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Ban className="size-3.5" />
                </Button>
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
