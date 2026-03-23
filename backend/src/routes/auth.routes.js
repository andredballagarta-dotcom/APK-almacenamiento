import { Router } from 'express';
import { loginController, loginValidation, meController } from '../controllers/auth.controller.js';
import { validateRequest } from '../middleware/validate.middleware.js';
import { authRequired } from '../middleware/auth.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const router = Router();
router.post('/login', loginValidation, validateRequest, asyncHandler(loginController));
router.get('/me', authRequired, asyncHandler(meController));
export default router;
