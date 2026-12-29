import { useQuery } from '@tanstack/react-query';
import { shareApi } from '../api/share.api';

export function useShareLinks(fileId: string | null) {
  return useQuery({
    queryKey: ['share-links', fileId],
    queryFn: () => shareApi.listShareLinks(fileId!),
    enabled: Boolean(fileId),
  });
}
