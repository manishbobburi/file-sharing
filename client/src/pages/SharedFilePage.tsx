import { AxiosError } from 'axios';
import { AlertCircle, Clock, CloudUpload, Download } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { FileIcon } from '@/components/common/FileIcon';
import { Spinner } from '@/components/common/Spinner';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { shareApi } from '@/features/share/api/share.api';
import { PublicSharedFile } from '@/features/share/types/share.types';
import { formatBytes, formatDate } from '@/lib/utils';
import { ROUTES } from '@/router/routes';

type PageState =
  | { status: 'loading' }
  | { status: 'valid'; file: PublicSharedFile }
  | { status: 'gone' }
  | { status: 'not_found' };

export function SharedFilePage() {
  const { token } = useParams<{ token: string }>();
  const [state, setState] = useState<PageState>({ status: 'loading' });
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    if (!token) {
      setState({ status: 'not_found' });
      return;
    }

    let cancelled = false;
    setState({ status: 'loading' });
    setPreviewUrl(null);

    shareApi
      .getPublicMetadata(token)
      .then((file) => {
        if (cancelled) return;
        setState({ status: 'valid', file });

        if (file.isPreviewable) {
          setIsPreviewLoading(true);
          shareApi
            .getPublicPreviewUrl(token)
            .then((url) => {
              if (!cancelled) setPreviewUrl(url);
            })
            .catch(() => {
              // Preview is optional; download still works
            })
            .finally(() => {
              if (!cancelled) setIsPreviewLoading(false);
            });
        }
      })
      .catch((err: AxiosError) => {
        if (cancelled) return;
        if (err.response?.status === 410) {
          setState({ status: 'gone' });
        } else {
          setState({ status: 'not_found' });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleDownload = async () => {
    if (!token) return;
    setIsDownloading(true);
    try {
      const url = await shareApi.getPublicDownloadUrl(token);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      const axiosErr = err as AxiosError;
      if (axiosErr.response?.status === 410) {
        setState({ status: 'gone' });
      } else {
        toast.error('Failed to download file');
      }
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center bg-background p-4 sm:p-6">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="mb-6 flex items-center gap-2 text-sm font-semibold tracking-tight">
        <CloudUpload className="size-5" />
        <span>FileShare</span>
      </div>

      {state.status === 'loading' && (
        <Card className="w-full max-w-lg">
          <CardContent className="flex flex-col items-center justify-center gap-3 py-12">
            <Spinner className="size-6" />
            <p className="text-sm text-muted-foreground">
              Loading shared file...
            </p>
          </CardContent>
        </Card>
      )}

      {state.status === 'gone' && (
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <div className="mx-auto mb-2 flex size-10 items-center justify-center rounded-full bg-muted">
              <Clock className="size-5 text-muted-foreground" />
            </div>
            <CardTitle>Link Expired or Revoked</CardTitle>
            <CardDescription>
              This share link is no longer active. Ask the file owner for a new
              link.
            </CardDescription>
          </CardHeader>
          <CardFooter className="justify-center">
            <Link
              to={ROUTES.LOGIN}
              className={buttonVariants({ variant: 'outline' })}
            >
              Go to FileShare
            </Link>
          </CardFooter>
        </Card>
      )}

      {state.status === 'not_found' && (
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <div className="mx-auto mb-2 flex size-10 items-center justify-center rounded-full bg-muted">
              <AlertCircle className="size-5 text-muted-foreground" />
            </div>
            <CardTitle>Shared File Not Found</CardTitle>
            <CardDescription>
              This share link is invalid or the file has been deleted.
            </CardDescription>
          </CardHeader>
          <CardFooter className="justify-center">
            <Link
              to={ROUTES.LOGIN}
              className={buttonVariants({ variant: 'outline' })}
            >
              Go to FileShare
            </Link>
          </CardFooter>
        </Card>
      )}

      {state.status === 'valid' && (
        <Card className="w-full max-w-2xl">
          <CardHeader>
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                <FileIcon
                  extension={state.file.extension}
                  className="size-5"
                />
              </div>
              <div className="min-w-0 flex-1">
                <CardTitle className="truncate">{state.file.name}</CardTitle>
                <CardDescription className="mt-1 flex flex-wrap items-center gap-2">
                  <span>{formatBytes(state.file.sizeBytes)}</span>
                  <Badge variant="outline">
                    {state.file.extension.toUpperCase()}
                  </Badge>
                  {state.file.expiresAt && (
                    <span>
                      · Expires {formatDate(state.file.expiresAt)}
                    </span>
                  )}
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          {state.file.isPreviewable && (
            <>
              <Separator />
              <CardContent className="pt-4">
                <div className="flex min-h-[260px] items-center justify-center overflow-hidden rounded-lg border bg-muted/30">
                  {isPreviewLoading ? (
                    <Spinner className="size-6" />
                  ) : previewUrl ? (
                    state.file.extension.toLowerCase() === 'pdf' ? (
                      <iframe
                        src={previewUrl}
                        title={state.file.name}
                        className="h-[60vh] w-full"
                      />
                    ) : (
                      <img
                        src={previewUrl}
                        alt={state.file.name}
                        className="max-h-[60vh] w-auto object-contain"
                      />
                    )
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Preview unavailable. Use Download below.
                    </p>
                  )}
                </div>
              </CardContent>
            </>
          )}

          <CardFooter className="justify-end">
            <Button onClick={handleDownload} disabled={isDownloading}>
              <Download className="mr-1.5 size-4" />
              {isDownloading ? 'Preparing download...' : 'Download File'}
            </Button>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
