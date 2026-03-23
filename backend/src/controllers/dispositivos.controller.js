import { body } from 'express-validator';
import { registrarDispositivoPush } from '../services/push-token.service.js';

export const pushTokenValidation = [
  body('expo_push_token').notEmpty().withMessage('El token push es obligatorio.'),
  body('plataforma').optional().isString().withMessage('La plataforma debe ser texto.'),
  body('dispositivo').optional().isString().withMessage('El dispositivo debe ser texto.')
];

export async function registrarPushToken(req, res) {
  await registrarDispositivoPush({
    idUsuario: req.user.sub,
    expoPushToken: req.body.expo_push_token,
    plataforma: req.body.plataforma || 'android',
    dispositivo: req.body.dispositivo || null
  });

  res.status(201).json({ message: 'Token push registrado correctamente.' });
}
