import { Router } from 'express';
import { shareLinkController } from '../controllers/shareLink.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { revokeShareLinkSchema } from '../validators/shareLink.validator.js';

const router = Router();

router.use(authenticate);

router.delete(
  '/:linkId',
  validate(revokeShareLinkSchema),
  shareLinkController.revokeShareLink
);

export default router;
