import { z } from 'zod';

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, 'Invalid resource ID');

export const createShareLinkSchema = z.object({
  params: z.object({
    fileId: objectIdSchema,
  }),
  body: z.object({
    expiresIn: z.enum(['1h', '1d', '7d', '30d', 'never']),
  }),
});

export const listShareLinksSchema = z.object({
  params: z.object({
    fileId: objectIdSchema,
  }),
});

export const revokeShareLinkSchema = z.object({
  params: z.object({
    linkId: objectIdSchema,
  }),
});

export const publicTokenParamSchema = z.object({
  params: z.object({
    token: z
      .string()
      .trim()
      .min(32, 'Invalid share token')
      .max(128, 'Invalid share token'),
  }),
});

export type CreateShareLinkInput = z.infer<typeof createShareLinkSchema>['body'];
