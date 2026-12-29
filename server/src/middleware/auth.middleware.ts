import { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/apiError.js';
import { verifyAccessToken } from '../utils/token.js';

export function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw ApiError.unauthorized('Missing or invalid authorization header', 'UNAUTHORIZED');
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw ApiError.unauthorized('Missing access token', 'UNAUTHORIZED');
  }

  req.user = verifyAccessToken(token);
  next();
}
