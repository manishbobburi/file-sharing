import { FileModel, IFile } from '../models/file.model.js';
import { FileStatus, PaginationParams } from '../types/index.js';

export interface CreateFileInput {
  ownerId: string;
  originalName: string;
  storageKey: string;
  mimeType: string;
  extension: string;
  sizeBytes: number;
  status?: FileStatus;
}

export const fileRepository = {
  async create(input: CreateFileInput): Promise<IFile> {
    return FileModel.create(input);
  },

  async findById(fileId: string): Promise<IFile | null> {
    return FileModel.findById(fileId);
  },

  async findOwnedById(
    fileId: string,
    ownerId: string,
    status?: FileStatus
  ): Promise<IFile | null> {
    const query: Record<string, unknown> = { _id: fileId, ownerId };
    if (status) {
      query.status = status;
    }
    return FileModel.findOne(query);
  },

  async markReady(fileId: string, actualSizeBytes: number): Promise<IFile | null> {
    return FileModel.findOneAndUpdate(
      { _id: fileId, status: 'pending' },
      { status: 'ready', sizeBytes: actualSizeBytes },
      { new: true }
    );
  },

  async listReadyByOwner(
    ownerId: string,
    { page, limit }: PaginationParams
  ): Promise<{ items: IFile[]; total: number }> {
    const filter = { ownerId, status: 'ready' as const };
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      FileModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      FileModel.countDocuments(filter),
    ]);

    return { items, total };
  },

  async deleteById(fileId: string): Promise<IFile | null> {
    return FileModel.findByIdAndDelete(fileId);
  },
};
