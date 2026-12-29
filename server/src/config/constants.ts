export const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB
export const STORAGE_QUOTA_BYTES = 100 * 1024 * 1024; // 100 MB
export const BCRYPT_COST = 12;

export const ALLOWED_TYPES: Record<string, readonly string[]> = {
  jpg: ['image/jpeg'],
  jpeg: ['image/jpeg'],
  png: ['image/png'],
  gif: ['image/gif'],
  webp: ['image/webp'],
  pdf: ['application/pdf'],
  txt: ['text/plain'],
  csv: ['text/csv', 'application/csv', 'text/plain'],
  doc: ['application/msword'],
  docx: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  xls: ['application/vnd.ms-excel'],
  xlsx: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
  ppt: ['application/vnd.ms-powerpoint'],
  pptx: ['application/vnd.openxmlformats-officedocument.presentationml.presentation'],
  zip: ['application/zip', 'application/x-zip-compressed'],
};

// Extensions whose magic bytes may be reported as a container type on partial reads
export const MAGIC_BYTE_COMPATIBLE_MIMES: Record<string, readonly string[]> = {
  doc: ['application/msword', 'application/x-cfb'],
  xls: ['application/vnd.ms-excel', 'application/x-cfb'],
  ppt: ['application/vnd.ms-powerpoint', 'application/x-cfb'],
  docx: [
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/zip',
  ],
  xlsx: [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/zip',
  ],
  pptx: [
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/zip',
  ],
  zip: ['application/zip'],
};

export const NO_MAGIC_BYTES_EXTENSIONS = new Set(['txt', 'csv']);

export const PREVIEWABLE_EXTENSIONS = new Set([
  'jpg',
  'jpeg',
  'png',
  'gif',
  'webp',
  'pdf',
]);

export const EXPIRY_MAP = {
  '1h': 60 * 60 * 1000,
  '1d': 24 * 60 * 60 * 1000,
  '7d': 7 * 24 * 60 * 60 * 1000,
  '30d': 30 * 24 * 60 * 60 * 1000,
  never: null,
} as const;

export type ExpiryOption = keyof typeof EXPIRY_MAP;

export const URL_EXPIRIES = {
  UPLOAD_PUT_SECONDS: 300,
  PREVIEW_GET_SECONDS: 60,
  DOWNLOAD_GET_SECONDS: 60,
} as const;

export const REFRESH_COOKIE_NAME = 'refreshToken';
export const REFRESH_COOKIE_PATH = '/api/v1/auth';
export const MAGIC_BYTES_RANGE_END = 4095; // First 4 KB (0-4095)
