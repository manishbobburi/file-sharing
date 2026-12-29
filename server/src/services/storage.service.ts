import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { MAGIC_BYTES_RANGE_END } from '../config/constants.js';
import { R2_BUCKET, r2Client } from '../config/r2.js';

export interface HeadObjectResult {
  contentLength: number;
  contentType: string;
}

function sanitizeHeaderFilename(name: string): string {
  return name.replace(/["\\\r\n]/g, '_');
}

export const storageService = {
  async createUploadUrl(params: {
    key: string;
    contentType: string;
    contentLength: number;
    expiresInSeconds: number;
  }): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: R2_BUCKET,
      Key: params.key,
      ContentType: params.contentType,
      ContentLength: params.contentLength,
    });

    return getSignedUrl(r2Client, command, {
      expiresIn: params.expiresInSeconds,
    });
  },

  async headObject(key: string): Promise<HeadObjectResult | null> {
    try {
      const result = await r2Client.send(
        new HeadObjectCommand({
          Bucket: R2_BUCKET,
          Key: key,
        })
      );

      return {
        contentLength: result.ContentLength ?? 0,
        contentType: result.ContentType ?? '',
      };
    } catch (err) {
      const status = (err as { $metadata?: { httpStatusCode?: number } })
        .$metadata?.httpStatusCode;
      const name = (err as { name?: string }).name;
      if (status === 404 || name === 'NotFound' || name === 'NoSuchKey') {
        return null;
      }
      throw err;
    }
  },

  async getObjectRange(
    key: string,
    startByte = 0,
    endByte = MAGIC_BYTES_RANGE_END
  ): Promise<Buffer> {
    const result = await r2Client.send(
      new GetObjectCommand({
        Bucket: R2_BUCKET,
        Key: key,
        Range: `bytes=${startByte}-${endByte}`,
      })
    );

    if (!result.Body) {
      return Buffer.alloc(0);
    }

    const bytes = await result.Body.transformToByteArray();
    return Buffer.from(bytes);
  },

  async deleteObject(key: string): Promise<void> {
    await r2Client.send(
      new DeleteObjectCommand({
        Bucket: R2_BUCKET,
        Key: key,
      })
    );
  },

  async createPreviewUrl(params: {
    key: string;
    contentType: string;
    expiresInSeconds: number;
  }): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: R2_BUCKET,
      Key: params.key,
      ResponseContentDisposition: 'inline',
      ResponseContentType: params.contentType,
    });

    return getSignedUrl(r2Client, command, {
      expiresIn: params.expiresInSeconds,
    });
  },

  async createDownloadUrl(params: {
    key: string;
    fileName: string;
    expiresInSeconds: number;
  }): Promise<string> {
    const safeName = sanitizeHeaderFilename(params.fileName);
    const command = new GetObjectCommand({
      Bucket: R2_BUCKET,
      Key: params.key,
      ResponseContentDisposition: `attachment; filename="${safeName}"`,
    });

    return getSignedUrl(r2Client, command, {
      expiresIn: params.expiresInSeconds,
    });
  },
};
