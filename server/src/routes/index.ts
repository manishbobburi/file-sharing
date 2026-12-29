import { Router } from 'express';
import authRoutes from './auth.routes.js';
import fileRoutes from './file.routes.js';
import publicRoutes from './public.routes.js';
import shareLinkRoutes from './shareLink.routes.js';
import userRoutes from './user.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/files', fileRoutes);
router.use('/share-links', shareLinkRoutes);
router.use('/public', publicRoutes);

export default router;
