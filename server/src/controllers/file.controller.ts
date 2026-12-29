import { Request, Response } from 'express';
import { fileService } from '../services/file.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendPaginated, sendSuccess } from '../utils/response.js';
import { CreateFileInput, ListFilesQuery } from '../validators/file.validator.js';

export const fileController = {
  createFile: asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const body = req.body as CreateFileInput;
    const result = await fileService.createPendingFile(req.user!.id, body);
    sendSuccess(res, result, 201);
  }),

  completeUpload: asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const fileId = req.params.fileId as string;
      const result = await fileService.completeUpload(req.user!.id, fileId);
      sendSuccess(res, result);
    }
  ),

  listFiles: asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { page, limit } = req.query as unknown as ListFilesQuery;
    const result = await fileService.listFiles(req.user!.id, { page, limit });
    sendPaginated(res, {
      items: result.items,
      page,
      limit,
      total: result.total,
    });
  }),

  getPreviewUrl: asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const fileId = req.params.fileId as string;
      const result = await fileService.getPreviewUrl(req.user!.id, fileId);
      sendSuccess(res, result);
    }
  ),

  getDownloadUrl: asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const fileId = req.params.fileId as string;
      const result = await fileService.getDownloadUrl(req.user!.id, fileId);
      sendSuccess(res, result);
    }
  ),

  deleteFile: asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const fileId = req.params.fileId as string;
    await fileService.deleteFile(req.user!.id, fileId);
    res.status(204).send();
  }),
};
