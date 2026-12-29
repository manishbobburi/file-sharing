import { Request, Response } from 'express';
import { userService } from '../services/user.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const userController = {
  getMe: asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const profile = await userService.getMe(req.user!.id);
    sendSuccess(res, profile);
  }),
};
