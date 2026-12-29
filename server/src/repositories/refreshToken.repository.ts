import { IRefreshToken, RefreshTokenModel } from '../models/refreshToken.model.js';

export interface CreateRefreshTokenInput {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  userAgent?: string;
  ipAddress?: string;
}

export const refreshTokenRepository = {
  async create(input: CreateRefreshTokenInput): Promise<IRefreshToken> {
    return RefreshTokenModel.create(input);
  },

  async findByTokenHash(tokenHash: string): Promise<IRefreshToken | null> {
    return RefreshTokenModel.findOne({ tokenHash });
  },

  async revokeById(tokenId: string): Promise<IRefreshToken | null> {
    return RefreshTokenModel.findByIdAndUpdate(
      tokenId,
      { revokedAt: new Date() },
      { new: true }
    );
  },

  async revokeByTokenHash(tokenHash: string): Promise<IRefreshToken | null> {
    return RefreshTokenModel.findOneAndUpdate(
      { tokenHash, revokedAt: null },
      { revokedAt: new Date() },
      { new: true }
    );
  },

  async revokeAllForUser(userId: string): Promise<void> {
    await RefreshTokenModel.updateMany(
      { userId, revokedAt: null },
      { revokedAt: new Date() }
    );
  },
};
