import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { toast } from 'sonner';
import { ApiErrorResponse } from '@/types';
import { shareApi } from '../api/share.api';
import { CreateShareLinkPayload } from '../types/share.types';

export function useCreateShareLink() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ fileId, expiresIn }: CreateShareLinkPayload) =>
      shareApi.createShareLink(fileId, expiresIn),
    onSuccess: async (shareLink) => {
      toast.success('Share link created');
      await queryClient.invalidateQueries({
        queryKey: ['share-links', shareLink.fileId],
      });
    },
    onError: (err: AxiosError<ApiErrorResponse>) => {
      toast.error(err.response?.data?.message || 'Failed to create share link');
    },
  });
}
