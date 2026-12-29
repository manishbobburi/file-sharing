import crypto from 'node:crypto';
import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AuthUserPayload } from '../types/index.js';
import { ApiError } from './apiError.js';

export function signAccessToken(payload: AuthUserPayload): string {
  const options: SignOptions = {
    expiresIn: env.ACCESS_TOKEN_EXPIRES as SignOptions['expiresIn'],
  };
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, options);
}

export function verifyAccessToken(token: string): AuthUserPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as jwt.JwtPayload;
    if (
      typeof decoded.id !== 'string' ||
      typeof decoded.email !== 'string'
    ) {
      throw ApiError.unauthorized('Invalid access token', 'INVALID_TOKEN');
    }
    return { id: decoded.id, email: decoded.email };
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    throw ApiError.unauthorized('Invalid or expired access token', 'INVALID_TOKEN');
  }
}

export function generateRefreshToken(): string {
  return crypto.randomBytes(48).toString('hex');
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function generateShareToken(): string {
  return crypto.randomBytes(24).toString('hex');
}
