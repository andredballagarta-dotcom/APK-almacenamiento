import { Router } from 'express';
import { registrarPushToken, pushTokenValidation } from '../controllers/dispositivos.controller.js';
import { authRequired } from '../middleware/auth.middleware.js';
import { validateRequest } from '../middleware/validate.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.use(authRequired);
router.post('/push-token', pushTokenValidation, validateRequest, asyncHandler(registrarPushToken));

export default router;
