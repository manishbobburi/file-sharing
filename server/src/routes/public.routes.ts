import { Router } from 'express';
import { publicController } from '../controllers/public.controller.js';
import { publicLimiter } from '../middleware/rateLimiter.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { publicTokenParamSchema } from '../validators/shareLink.validator.js';

const router = Router();

router.use(publicLimiter);

router.get(
  '/shared/:token',
  validate(publicTokenParamSchema),
  publicController.getSharedMetadata
);
router.get(
  '/shared/:token/preview-url',
  validate(publicTokenParamSchema),
  publicController.getSharedPreviewUrl
);
router.post(
  '/shared/:token/download-url',
  validate(publicTokenParamSchema),
  publicController.getSharedDownloadUrl
);

export default router;
