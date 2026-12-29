import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IShareLink extends Document {
  _id: mongoose.Types.ObjectId;
  fileId: mongoose.Types.ObjectId;
  ownerId: mongoose.Types.ObjectId;
  token: string;
  expiresAt: Date | null;
  revokedAt: Date | null;
  downloadCount: number;
  lastAccessedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const shareLinkSchema = new Schema<IShareLink>(
  {
    fileId: {
      type: Schema.Types.ObjectId,
      ref: 'File',
      required: true,
    },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    token: {
      type: String,
      required: true,
      unique: true,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
    revokedAt: {
      type: Date,
      default: null,
    },
    downloadCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastAccessedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

shareLinkSchema.index({ fileId: 1, createdAt: -1 });
shareLinkSchema.index({ ownerId: 1 });

export const ShareLinkModel: Model<IShareLink> = mongoose.model<IShareLink>(
  'ShareLink',
  shareLinkSchema
);
