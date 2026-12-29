import { IUser, UserModel } from '../models/user.model.js';

export interface CreateUserInput {
  name: string;
  email: string;
  passwordHash: string;
}

export const userRepository = {
  async findByEmail(email: string): Promise<IUser | null> {
    return UserModel.findOne({ email: email.toLowerCase().trim() });
  },

  async findByEmailWithPassword(email: string): Promise<IUser | null> {
    return UserModel.findOne({ email: email.toLowerCase().trim() }).select(
      '+passwordHash'
    );
  },

  async findById(userId: string): Promise<IUser | null> {
    return UserModel.findById(userId);
  },

  async create(input: CreateUserInput): Promise<IUser> {
    return UserModel.create(input);
  },

  async incrementStorageIfWithinQuota(
    userId: string,
    bytes: number,
    quotaBytes: number
  ): Promise<IUser | null> {
    return UserModel.findOneAndUpdate(
      {
        _id: userId,
        storageUsedBytes: { $lte: quotaBytes - bytes },
      },
      { $inc: { storageUsedBytes: bytes } },
      { new: true }
    );
  },

  async decrementStorage(userId: string, bytes: number): Promise<IUser | null> {
    return UserModel.findOneAndUpdate(
      { _id: userId },
      [
        {
          $set: {
            storageUsedBytes: {
              $max: [0, { $subtract: ['$storageUsedBytes', bytes] }],
            },
          },
        },
      ],
      { new: true }
    );
  },
};
