import mongoose, { Document, Model, Schema } from 'mongoose';
import { FileStatus } from '../types/index.js';

export interface IFile extends Document {
  _id: mongoose.Types.ObjectId;
  ownerId: mongoose.Types.ObjectId;
  originalName: string;
  storageKey: string;
  mimeType: string;
  extension: string;
  sizeBytes: number;
  status: FileStatus;
  createdAt: Date;
  updatedAt: Date;
}

const fileSchema = new Schema<IFile>(
  {
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    originalName: {
      type: String,
      required: true,
      trim: true,
    },
    storageKey: {
      type: String,
      required: true,
      unique: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    extension: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    sizeBytes: {
      type: Number,
      required: true,
      min: 1,
    },
    status: {
      type: String,
      enum: ['pending', 'ready'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

fileSchema.index({ ownerId: 1, status: 1, createdAt: -1 });
fileSchema.index(
  { createdAt: 1 },
  {
    expireAfterSeconds: 3600,
    partialFilterExpression: { status: 'pending' },
  }
);

export const FileModel: Model<IFile> = mongoose.model<IFile>('File', fileSchema);
