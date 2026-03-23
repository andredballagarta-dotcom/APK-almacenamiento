import { body } from 'express-validator';
import { login } from '../services/auth.service.js';
import { registrarBitacora } from '../services/bitacora.service.js';

export const loginValidation = [
  body('nombre_usuario').notEmpty().withMessage('El usuario es obligatorio.'),
  body('password').notEmpty().withMessage('La contraseña es obligatoria.')
];

export async function loginController(req, res) {
  const data = await login(req.body.nombre_usuario, req.body.password);
  await registrarBitacora({ idUsuario: data.user.id_usuario, accion: 'Inicio de sesión', tabla: 'USUARIO', registro: String(data.user.id_usuario) });
  res.json(data);
}

export async function meController(req, res) { res.json({ user: req.user }); }
