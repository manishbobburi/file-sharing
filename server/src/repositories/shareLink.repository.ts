import { IShareLink, ShareLinkModel } from '../models/shareLink.model.js';

export interface CreateShareLinkInput {
  fileId: string;
  ownerId: string;
  token: string;
  expiresAt: Date | null;
}

export const shareLinkRepository = {
  async create(input: CreateShareLinkInput): Promise<IShareLink> {
    return ShareLinkModel.create(input);
  },

  async findByToken(token: string): Promise<IShareLink | null> {
    return ShareLinkModel.findOne({ token });
  },

  async findByIdAndOwner(
    linkId: string,
    ownerId: string
  ): Promise<IShareLink | null> {
    return ShareLinkModel.findOne({ _id: linkId, ownerId });
  },

  async listByFileAndOwner(
    fileId: string,
    ownerId: string
  ): Promise<IShareLink[]> {
    return ShareLinkModel.find({ fileId, ownerId }).sort({ createdAt: -1 });
  },

  async revokeById(linkId: string): Promise<IShareLink | null> {
    return ShareLinkModel.findByIdAndUpdate(
      linkId,
      { revokedAt: new Date() },
      { new: true }
    );
  },

  async incrementDownloadCount(linkId: string): Promise<IShareLink | null> {
    return ShareLinkModel.findByIdAndUpdate(
      linkId,
      {
        $inc: { downloadCount: 1 },
        $set: { lastAccessedAt: new Date() },
      },
      { new: true }
    );
  },

  async deleteAllByFileId(fileId: string): Promise<void> {
    await ShareLinkModel.deleteMany({ fileId });
  },
};
