import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { toast } from 'sonner';
import { ApiErrorResponse } from '@/types';
import { shareApi } from '../api/share.api';

export function useRevokeShareLink(fileId: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (linkId: string) => shareApi.revokeShareLink(linkId),
    onSuccess: async () => {
      toast.success('Share link revoked');
      await queryClient.invalidateQueries({
        queryKey: ['share-links', fileId],
      });
    },
    onError: (err: AxiosError<ApiErrorResponse>) => {
      toast.error(err.response?.data?.message || 'Failed to revoke share link');
    },
  });
}
