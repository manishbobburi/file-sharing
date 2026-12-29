import { Request, Response } from 'express';
import { shareLinkService } from '../services/shareLink.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const publicController = {
  getSharedMetadata: asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const token = req.params.token as string;
      const metadata = await shareLinkService.getPublicMetadata(token);
      sendSuccess(res, metadata);
    }
  ),

  getSharedPreviewUrl: asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const token = req.params.token as string;
      const result = await shareLinkService.getPublicPreviewUrl(token);
      sendSuccess(res, result);
    }
  ),

  getSharedDownloadUrl: asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const token = req.params.token as string;
      const result = await shareLinkService.getPublicDownloadUrl(token);
      sendSuccess(res, result);
    }
  ),
};
