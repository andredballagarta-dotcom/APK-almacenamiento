import { Router } from 'express';
import { getDashboard } from '../controllers/dashboard.controller.js';
import { authRequired, requirePermission } from '../middleware/auth.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const router = Router();
router.get('/', authRequired, requirePermission('dashboard.ver'), asyncHandler(getDashboard));
export default router;
