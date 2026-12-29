import { env } from '../config/env.js';
import { IUser } from '../models/user.model.js';
import { refreshTokenRepository } from '../repositories/refreshToken.repository.js';
import { userRepository } from '../repositories/user.repository.js';
import { ApiError } from '../utils/apiError.js';
import { comparePassword, hashPassword } from '../utils/password.js';
import {
  generateRefreshToken,
  hashToken,
  signAccessToken,
} from '../utils/token.js';

export interface PublicUserDto {
  id: string;
  name: string;
  email: string;
  storageUsedBytes: number;
  createdAt: string;
}

function toPublicUserDto(user: IUser): PublicUserDto {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    storageUsedBytes: user.storageUsedBytes,
    createdAt: user.createdAt.toISOString(),
  };
}

function computeRefreshExpiryDate(): Date {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + env.REFRESH_TOKEN_EXPIRES_DAYS);
  return expiresAt;
}

export const authService = {
  async signup(input: {
    name: string;
    email: string;
    password: string;
  }): Promise<{ user: PublicUserDto }> {
    const existing = await userRepository.findByEmail(input.email);
    if (existing) {
      throw ApiError.conflict('Email is already registered', 'EMAIL_EXISTS');
    }

    const passwordHash = await hashPassword(input.password);
    const user = await userRepository.create({
      name: input.name,
      email: input.email,
      passwordHash,
    });

    return { user: toPublicUserDto(user) };
  },

  async login(input: {
    email: string;
    password: string;
    userAgent?: string;
    ipAddress?: string;
  }): Promise<{
    accessToken: string;
    refreshToken: string;
    user: PublicUserDto;
  }> {
    const user = await userRepository.findByEmailWithPassword(input.email);
    if (!user) {
      throw ApiError.unauthorized(
        'Invalid email or password',
        'INVALID_CREDENTIALS'
      );
    }

    const isMatch = await comparePassword(input.password, user.passwordHash);
    if (!isMatch) {
      throw ApiError.unauthorized(
        'Invalid email or password',
        'INVALID_CREDENTIALS'
      );
    }

    const accessToken = signAccessToken({
      id: user._id.toString(),
      email: user.email,
    });
    const refreshToken = generateRefreshToken();

    await refreshTokenRepository.create({
      userId: user._id.toString(),
      tokenHash: hashToken(refreshToken),
      expiresAt: computeRefreshExpiryDate(),
      userAgent: input.userAgent,
      ipAddress: input.ipAddress,
    });

    return {
      accessToken,
      refreshToken,
      user: toPublicUserDto(user),
    };
  },

  async refresh(input: {
    rawRefreshToken?: string;
    userAgent?: string;
    ipAddress?: string;
  }): Promise<{
    accessToken: string;
    refreshToken: string;
  }> {
    if (!input.rawRefreshToken) {
      throw ApiError.unauthorized('Refresh token missing', 'INVALID_TOKEN');
    }

    const tokenHash = hashToken(input.rawRefreshToken);
    const existingToken = await refreshTokenRepository.findByTokenHash(tokenHash);

    if (!existingToken) {
      throw ApiError.unauthorized('Invalid refresh token', 'INVALID_TOKEN');
    }

    // Reuse detection: if a revoked token is presented, revoke all tokens for this user
    if (existingToken.revokedAt !== null) {
      await refreshTokenRepository.revokeAllForUser(
        existingToken.userId.toString()
      );
      throw ApiError.unauthorized(
        'Refresh token reuse detected',
        'TOKEN_REUSE_DETECTED'
      );
    }

    if (existingToken.expiresAt.getTime() < Date.now()) {
      throw ApiError.unauthorized('Refresh token expired', 'TOKEN_EXPIRED');
    }

    const user = await userRepository.findById(existingToken.userId.toString());
    if (!user) {
      throw ApiError.unauthorized('User no longer exists', 'INVALID_TOKEN');
    }

    await refreshTokenRepository.revokeById(existingToken._id.toString());

    const newRefreshToken = generateRefreshToken();
    await refreshTokenRepository.create({
      userId: user._id.toString(),
      tokenHash: hashToken(newRefreshToken),
      expiresAt: computeRefreshExpiryDate(),
      userAgent: input.userAgent,
      ipAddress: input.ipAddress,
    });

    const accessToken = signAccessToken({
      id: user._id.toString(),
      email: user.email,
    });

    return {
      accessToken,
      refreshToken: newRefreshToken,
    };
  },

  async logout(rawRefreshToken?: string): Promise<void> {
    if (!rawRefreshToken) {
      return;
    }
    const tokenHash = hashToken(rawRefreshToken);
    await refreshTokenRepository.revokeByTokenHash(tokenHash);
  },
};
