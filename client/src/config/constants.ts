export const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB
export const STORAGE_QUOTA_BYTES = 100 * 1024 * 1024; // 100 MB
export const MAX_CONCURRENT_UPLOADS = 3;
export const FILES_PAGE_LIMIT = 20;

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
  docx: [
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ],
  xls: ['application/vnd.ms-excel'],
  xlsx: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
  ppt: ['application/vnd.ms-powerpoint'],
  pptx: [
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  ],
  zip: ['application/zip', 'application/x-zip-compressed'],
};

export const ALLOWED_EXTENSIONS_ACCEPT = Object.keys(ALLOWED_TYPES)
  .map((ext) => `.${ext}`)
  .join(',');

export const EXPIRY_OPTIONS = [
  { value: '1h', label: '1 hour' },
  { value: '1d', label: '1 day' },
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: 'never', label: 'Never expires' },
] as const;

export type ExpiryOption = (typeof EXPIRY_OPTIONS)[number]['value'];
