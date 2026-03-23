import bcrypt from 'bcryptjs';
import { body, param } from 'express-validator';
import { execute, query } from '../config/db.js';
import { registrarBitacora } from '../services/bitacora.service.js';

export const usuarioValidation = [
  body('nombre_usuario').notEmpty().withMessage('El nombre de usuario es obligatorio.'),
  body('password').optional({ nullable: true, checkFalsy: true }).isLength({ min: 6 }).withMessage('La contraseña debe tener mínimo 6 caracteres.'),
  body('tipo_usuario').notEmpty().withMessage('El tipo de usuario es obligatorio.')
];
export const permisosValidation = [
  param('id').isInt().withMessage('Id inválido.'),
  body('permisos').isArray().withMessage('Debe enviar un arreglo de permisos.')
];

export async function listarUsuarios(_req, res) {
  const usuarios = await query(`SELECT id_usuario, nombre_usuario, tipo_usuario, estado, fecha_creacion FROM USUARIO ORDER BY id_usuario DESC`);
  for (const usuario of usuarios) {
    const permisos = await query(
      `SELECT p.nombre_permiso
       FROM USUARIO_PERMISO up
       INNER JOIN PERMISO p ON p.id_permiso = up.id_permiso
       WHERE up.id_usuario=?`,
      [usuario.id_usuario]
    );
    usuario.permisos = permisos.map((item) => item.nombre_permiso);
  }
  res.json(usuarios);
}
export async function crearUsuario(req, res) {
  const { nombre_usuario, password, tipo_usuario, estado = 'activo' } = req.body;
  const hash = await bcrypt.hash(password || 'Cambio123*', 10);
  const result = await execute(
    `INSERT INTO USUARIO (nombre_usuario, contraseña, tipo_usuario, estado) VALUES (?, ?, ?, ?)`,
    [nombre_usuario, hash, tipo_usuario, estado]
  );
  await registrarBitacora({ idUsuario: req.user.sub, accion: 'Creación de usuario', tabla: 'USUARIO', registro: String(result.insertId), detalles: nombre_usuario });
  res.status(201).json({ message: 'Usuario creado correctamente.', id: result.insertId });
}
export async function actualizarUsuario(req, res) {
  const { nombre_usuario, password, tipo_usuario, estado = 'activo' } = req.body;
  if (password) {
    const hash = await bcrypt.hash(password, 10);
    await execute(`UPDATE USUARIO SET nombre_usuario=?, contraseña=?, tipo_usuario=?, estado=? WHERE id_usuario=?`, [nombre_usuario, hash, tipo_usuario, estado, req.params.id]);
  } else {
    await execute(`UPDATE USUARIO SET nombre_usuario=?, tipo_usuario=?, estado=? WHERE id_usuario=?`, [nombre_usuario, tipo_usuario, estado, req.params.id]);
  }
  await registrarBitacora({ idUsuario: req.user.sub, accion: 'Actualización de usuario', tabla: 'USUARIO', registro: String(req.params.id), detalles: nombre_usuario });
  res.json({ message: 'Usuario actualizado correctamente.' });
}
export async function asignarPermisos(req, res) {
  await execute(`DELETE FROM USUARIO_PERMISO WHERE id_usuario=?`, [req.params.id]);
  for (const permisoId of req.body.permisos) {
    await execute(`INSERT INTO USUARIO_PERMISO (id_usuario, id_permiso) VALUES (?, ?)`, [req.params.id, permisoId]);
  }
  await registrarBitacora({ idUsuario: req.user.sub, accion: 'Asignación de permisos', tabla: 'USUARIO_PERMISO', registro: String(req.params.id) });
  res.json({ message: 'Permisos actualizados correctamente.' });
}
