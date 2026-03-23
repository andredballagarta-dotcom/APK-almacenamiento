import { body } from 'express-validator';
import { execute, query } from '../config/db.js';
import { registrarBitacora } from '../services/bitacora.service.js';
export const estadoValidation = [body('nombre_estado').notEmpty().withMessage('El nombre del estado es obligatorio.')];
export async function listarEstadosDetallados(_req, res) {
  const rows = await query(
    `SELECT ee.*, COUNT(e.id_equipo) AS total_equipos
     FROM ESTADO_EQUIPO ee LEFT JOIN EQUIPO e ON e.id_estado = ee.id_estado
     GROUP BY ee.id_estado ORDER BY ee.nombre_estado`
  );
  res.json(rows);
}
export async function crearEstado(req, res) {
  const result = await execute(`INSERT INTO ESTADO_EQUIPO (nombre_estado, descripcion) VALUES (?, ?)`, [req.body.nombre_estado, req.body.descripcion || null]);
  await registrarBitacora({ idUsuario: req.user.sub, accion: 'Creación de estado', tabla: 'ESTADO_EQUIPO', registro: String(result.insertId), detalles: req.body.nombre_estado });
  res.status(201).json({ message: 'Estado creado correctamente.' });
}
