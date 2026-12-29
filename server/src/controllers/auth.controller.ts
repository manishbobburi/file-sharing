import { CookieOptions, Request, Response } from 'express';
import {
  REFRESH_COOKIE_NAME,
  REFRESH_COOKIE_PATH,
} from '../config/constants.js';
import { env } from '../config/env.js';
import { authService } from '../services/auth.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { LoginInput, SignupInput } from '../validators/auth.validator.js';

function getRefreshCookieOptions(): CookieOptions {
  const isProd = env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: REFRESH_COOKIE_PATH,
    maxAge: env.REFRESH_TOKEN_EXPIRES_DAYS * 24 * 60 * 60 * 1000,
  };
}

export const authController = {
  signup: asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const body = req.body as SignupInput;
    const result = await authService.signup(body);
    sendSuccess(res, result, 201);
  }),

  login: asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const body = req.body as LoginInput;
    const result = await authService.login({
      email: body.email,
      password: body.password,
      userAgent: req.get('user-agent'),
      ipAddress: req.ip,
    });

    res.cookie(
      REFRESH_COOKIE_NAME,
      result.refreshToken,
      getRefreshCookieOptions()
    );

    sendSuccess(res, {
      accessToken: result.accessToken,
      user: result.user,
    });
  }),

  refresh: asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const rawRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME] as
      | string
      | undefined;

    const result = await authService.refresh({
      rawRefreshToken,
      userAgent: req.get('user-agent'),
      ipAddress: req.ip,
    });

    res.cookie(
      REFRESH_COOKIE_NAME,
      result.refreshToken,
      getRefreshCookieOptions()
    );

    sendSuccess(res, {
      accessToken: result.accessToken,
    });
  }),

  logout: asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const rawRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME] as
      | string
      | undefined;

    await authService.logout(rawRefreshToken);

    const { maxAge: _maxAge, ...clearOptions } = getRefreshCookieOptions();
    res.clearCookie(REFRESH_COOKIE_NAME, clearOptions);
    res.status(204).send();
  }),
};
