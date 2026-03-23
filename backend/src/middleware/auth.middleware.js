import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
export function authRequired(req, _res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) return next(new AppError('Token requerido.', 401));
  try {
    req.user = jwt.verify(token, env.jwtSecret);
    next();
  } catch {
    next(new AppError('Token inválido o vencido.', 401));
  }
}
export function requirePermission(permission) {
  return (req, _res, next) => {
    const permissions = req.user?.permissions || [];
    if (!permissions.includes(permission)) return next(new AppError('No tienes permisos para realizar esta acción.', 403));
    next();
  };
}
