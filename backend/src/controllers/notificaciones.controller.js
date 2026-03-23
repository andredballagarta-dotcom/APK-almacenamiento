import { param } from 'express-validator';
import { listarNotificaciones, marcarLeida } from '../services/notificacion.service.js';
export const markValidation = [param('id').isInt().withMessage('Id inválido.')];
export async function getNotificaciones(req, res) { res.json(await listarNotificaciones(req.query.limit || 50)); }
export async function marcarNotificacionLeida(req, res) { await marcarLeida(req.params.id); res.json({ message: 'Notificación marcada como leída.' }); }
