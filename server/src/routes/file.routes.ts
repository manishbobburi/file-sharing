import { Router } from 'express';
import { fileController } from '../controllers/file.controller.js';
import { shareLinkController } from '../controllers/shareLink.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { presignLimiter } from '../middleware/rateLimiter.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  createFileSchema,
  fileIdParamSchema,
  listFilesQuerySchema,
} from '../validators/file.validator.js';
import {
  createShareLinkSchema,
  listShareLinksSchema,
} from '../validators/shareLink.validator.js';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  presignLimiter,
  validate(createFileSchema),
  fileController.createFile
);
router.get('/', validate(listFilesQuerySchema), fileController.listFiles);
router.post(
  '/:fileId/complete',
  validate(fileIdParamSchema),
  fileController.completeUpload
);
router.get(
  '/:fileId/preview-url',
  validate(fileIdParamSchema),
  fileController.getPreviewUrl
);
router.get(
  '/:fileId/download-url',
  validate(fileIdParamSchema),
  fileController.getDownloadUrl
);
router.delete(
  '/:fileId',
  validate(fileIdParamSchema),
  fileController.deleteFile
);

router.post(
  '/:fileId/share-links',
  validate(createShareLinkSchema),
  shareLinkController.createShareLink
);
router.get(
  '/:fileId/share-links',
  validate(listShareLinksSchema),
  shareLinkController.listShareLinks
);

export default router;
