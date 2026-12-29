import { Request, Response } from 'express';
import { shareLinkService } from '../services/shareLink.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { CreateShareLinkInput } from '../validators/shareLink.validator.js';

export const shareLinkController = {
  createShareLink: asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const fileId = req.params.fileId as string;
      const { expiresIn } = req.body as CreateShareLinkInput;
      const result = await shareLinkService.createShareLink(
        req.user!.id,
        fileId,
        expiresIn
      );
      sendSuccess(res, result, 201);
    }
  ),

  listShareLinks: asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const fileId = req.params.fileId as string;
      const links = await shareLinkService.listShareLinks(req.user!.id, fileId);
      sendSuccess(res, links);
    }
  ),

  revokeShareLink: asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const linkId = req.params.linkId as string;
      await shareLinkService.revokeShareLink(req.user!.id, linkId);
      res.status(204).send();
    }
  ),
};
