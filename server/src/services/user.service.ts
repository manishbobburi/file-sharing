import { STORAGE_QUOTA_BYTES } from '../config/constants.js';
import { userRepository } from '../repositories/user.repository.js';
import { ApiError } from '../utils/apiError.js';

export interface UserProfileDto {
  id: string;
  name: string;
  email: string;
  storageUsedBytes: number;
  storageLimitBytes: number;
  createdAt: string;
}

export const userService = {
  async getMe(userId: string): Promise<UserProfileDto> {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw ApiError.notFound('User not found', 'USER_NOT_FOUND');
    }

    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      storageUsedBytes: user.storageUsedBytes,
      storageLimitBytes: STORAGE_QUOTA_BYTES,
      createdAt: user.createdAt.toISOString(),
    };
  },
};
