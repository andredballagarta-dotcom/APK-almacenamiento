import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export async function obtenerUsuarioConPermisos(nombreUsuario) {
  const rows = await query(
    `SELECT id_usuario, nombre_usuario, contraseña, tipo_usuario, estado, fecha_creacion
     FROM USUARIO WHERE nombre_usuario = ? LIMIT 1`,
    [nombreUsuario]
  );
  if (!rows.length) throw new AppError('Credenciales inválidas.', 401);
  const user = rows[0];
  const permisos = await query(
    `SELECT p.nombre_permiso
     FROM USUARIO_PERMISO up
     INNER JOIN PERMISO p ON p.id_permiso = up.id_permiso
     WHERE up.id_usuario = ?`,
    [user.id_usuario]
  );
  return { ...user, permisos: permisos.map((p) => p.nombre_permiso) };
}

export async function login(nombreUsuario, password) {
  const user = await obtenerUsuarioConPermisos(nombreUsuario);
  if (user.estado !== 'activo') throw new AppError('El usuario está inactivo.', 403);
  const ok = await bcrypt.compare(password, user.contraseña);
  if (!ok) throw new AppError('Credenciales inválidas.', 401);
  const token = jwt.sign(
    { sub: user.id_usuario, username: user.nombre_usuario, role: user.tipo_usuario, permissions: user.permisos },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
  return {
    token,
    user: {
      id_usuario: user.id_usuario,
      nombre_usuario: user.nombre_usuario,
      tipo_usuario: user.tipo_usuario,
      estado: user.estado,
      permisos: user.permisos
    }
  };
}
