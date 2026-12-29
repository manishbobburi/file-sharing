import path from 'node:path';
import { fileTypeFromBuffer } from 'file-type';
import {
  ALLOWED_TYPES,
  MAGIC_BYTE_COMPATIBLE_MIMES,
  NO_MAGIC_BYTES_EXTENSIONS,
  PREVIEWABLE_EXTENSIONS,
} from '../config/constants.js';

function stripControlChars(input: string): string {
  let out = '';
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    if (code >= 32 && code !== 127) {
      out += input[i];
    }
  }
  return out;
}

export function sanitizeFileName(rawName: string): string {
  const baseName = path.basename(rawName);
  const cleaned = stripControlChars(baseName)
    .replace(/[/\\:*?"<>|]/g, '_')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned || cleaned === '.' || cleaned === '..') {
    return 'file';
  }
  return cleaned.slice(0, 255);
}

export function extractExtension(fileName: string): string {
  const ext = path.extname(fileName).toLowerCase().replace(/^\./, '');
  return ext;
}

export function isAllowedFileType(extension: string, mimeType: string): boolean {
  const normalizedExt = extension.toLowerCase();
  const normalizedMime = mimeType.toLowerCase().split(';')[0]?.trim() ?? '';
  const allowedMimes = ALLOWED_TYPES[normalizedExt];

  if (!allowedMimes) {
    return false;
  }
  return allowedMimes.includes(normalizedMime);
}

export async function verifyMagicBytes(
  buffer: Buffer,
  extension: string
): Promise<boolean> {
  const normalizedExt = extension.toLowerCase();

  if (NO_MAGIC_BYTES_EXTENSIONS.has(normalizedExt)) {
    return true;
  }

  const detected = await fileTypeFromBuffer(buffer);
  if (!detected) {
    return false;
  }

  const compatible =
    MAGIC_BYTE_COMPATIBLE_MIMES[normalizedExt] ?? ALLOWED_TYPES[normalizedExt];

  if (!compatible) {
    return false;
  }

  return compatible.includes(detected.mime);
}

export function isPreviewableExtension(extension: string): boolean {
  return PREVIEWABLE_EXTENSIONS.has(extension.toLowerCase());
}
