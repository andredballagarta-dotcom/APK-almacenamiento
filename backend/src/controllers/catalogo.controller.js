import { query } from '../config/db.js';
export async function listarEstados(_req, res) {
  const rows = await query(`SELECT * FROM ESTADO_EQUIPO ORDER BY nombre_estado`);
  res.json(rows);
}
export async function listarPermisos(_req, res) {
  const rows = await query(`SELECT * FROM PERMISO ORDER BY nombre_permiso`);
  res.json(rows);
}
