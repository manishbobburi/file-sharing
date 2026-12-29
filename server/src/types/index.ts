export interface AuthUserPayload {
  id: string;
  email: string;
}

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export type FileStatus = 'pending' | 'ready';

export type ShareLinkStatus = 'active' | 'expired' | 'revoked';
