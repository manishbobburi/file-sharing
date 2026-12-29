import { useQuery } from '@tanstack/react-query';
import { FILES_PAGE_LIMIT } from '@/config/constants';
import { filesApi } from '../api/files.api';

export function useFiles(page: number, limit = FILES_PAGE_LIMIT) {
  return useQuery({
    queryKey: ['files', page, limit],
    queryFn: () => filesApi.listFiles(page, limit),
  });
}
