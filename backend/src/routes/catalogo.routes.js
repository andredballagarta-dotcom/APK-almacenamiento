import { Router } from 'express';
import { listarEstados, listarPermisos } from '../controllers/catalogo.controller.js';
import { authRequired } from '../middleware/auth.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const router = Router();
router.get('/estados', authRequired, asyncHandler(listarEstados));
router.get('/permisos', authRequired, asyncHandler(listarPermisos));
export default router;
