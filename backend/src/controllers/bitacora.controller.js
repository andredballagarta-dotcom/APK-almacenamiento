import { query } from '../config/db.js';
export async function listarBitacora(req, res) {
  const search = req.query.search?.trim() || '';
  const rows = await query(
    `SELECT b.*, u.nombre_usuario
     FROM BITACORA b
     INNER JOIN USUARIO u ON u.id_usuario = b.id_usuario
     WHERE (? = '' OR u.nombre_usuario LIKE ? OR b.accion_realizada LIKE ? OR b.tabla_afectada LIKE ?)
     ORDER BY b.fecha_hora DESC LIMIT 200`,
    [search, `%${search}%`, `%${search}%`, `%${search}%`]
  );
  res.json(rows);
}
