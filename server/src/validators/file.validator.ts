import { z } from 'zod';

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, 'Invalid resource ID');

export const createFileSchema = z.object({
  body: z.object({
    fileName: z.string().trim().min(1, 'File name is required').max(255),
    mimeType: z.string().trim().min(1, 'MIME type is required').max(255),
    sizeBytes: z
      .number()
      .int('sizeBytes must be an integer')
      .positive('sizeBytes must be greater than 0'),
  }),
});

export const fileIdParamSchema = z.object({
  params: z.object({
    fileId: objectIdSchema,
  }),
});

export const listFilesQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
  }),
});

export type CreateFileInput = z.infer<typeof createFileSchema>['body'];
export type ListFilesQuery = z.infer<typeof listFilesQuerySchema>['query'];
