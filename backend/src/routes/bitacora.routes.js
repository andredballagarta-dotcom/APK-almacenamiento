import { Router } from 'express';
import { listarBitacora } from '../controllers/bitacora.controller.js';
import { authRequired, requirePermission } from '../middleware/auth.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const router = Router();
router.use(authRequired);
router.get('/', requirePermission('bitacora.ver'), asyncHandler(listarBitacora));
export default router;
