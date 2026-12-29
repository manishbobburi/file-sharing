import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { ApiErrorResponse } from '@/types';
import { filesApi } from '../api/files.api';

export function useDeleteFile() {
  const queryClient = useQueryClient();
  const { refreshUser } = useAuth();

  return useMutation({
    mutationFn: (fileId: string) => filesApi.deleteFile(fileId),
    onSuccess: async () => {
      toast.success('File deleted');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['files'] }),
        refreshUser(),
      ]);
    },
    onError: (err: AxiosError<ApiErrorResponse>) => {
      toast.error(err.response?.data?.message || 'Failed to delete file');
    },
  });
}
