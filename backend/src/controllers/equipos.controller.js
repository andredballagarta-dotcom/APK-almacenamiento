import { body, param } from 'express-validator';
import { execute, query } from '../config/db.js';
import { registrarBitacora } from '../services/bitacora.service.js';
import { crearNotificacion } from '../services/notificacion.service.js';

export const equipoValidation = [
  body('serial').notEmpty().withMessage('El serial es obligatorio.'),
  body('id_estado').isInt().withMessage('El estado es obligatorio.'),
  body('id_cliente').isInt().withMessage('El cliente es obligatorio.')
];
export const equipoEstadoValidation = [
  param('id').isInt().withMessage('Id inválido.'),
  body('id_estado').isInt().withMessage('Debe seleccionar un estado.')
];

export async function listarEquipos(req, res) {
  const search = req.query.search?.trim() || '';
  const rows = await query(
    `SELECT e.*, ee.nombre_estado, c.nombre_cliente, c.nit_documento
     FROM EQUIPO e
     INNER JOIN ESTADO_EQUIPO ee ON ee.id_estado = e.id_estado
     INNER JOIN CLIENTE c ON c.id_cliente = e.id_cliente
     WHERE (? = '' OR e.serial LIKE ? OR e.marca LIKE ? OR e.modelo LIKE ? OR c.nombre_cliente LIKE ?)
     ORDER BY e.id_equipo DESC`,
    [search, `%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`]
  );
  res.json(rows);
}
export async function detalleEquipo(req, res) {
  const detalle = await query(
    `SELECT e.*, ee.nombre_estado, c.nombre_cliente
     FROM EQUIPO e
     INNER JOIN ESTADO_EQUIPO ee ON ee.id_estado = e.id_estado
     INNER JOIN CLIENTE c ON c.id_cliente = e.id_cliente
     WHERE e.id_equipo=?`,
    [req.params.id]
  );
  const historial = await query(
    `SELECT h.*, u.nombre_usuario
     FROM HISTORIAL_EQUIPO h
     INNER JOIN USUARIO u ON u.id_usuario = h.id_usuario
     WHERE h.id_equipo=? ORDER BY h.fecha_evento DESC`,
    [req.params.id]
  );
  res.json({ equipo: detalle[0] || null, historial });
}
export async function crearEquipo(req, res) {
  const { serial, procesador, ram, ssd, tipo_pantalla, marca, modelo, id_estado, id_cliente } = req.body;
  const result = await execute(
    `INSERT INTO EQUIPO (serial, procesador, ram, ssd, tipo_pantalla, marca, modelo, id_estado, id_cliente)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [serial, procesador || null, ram || null, ssd || null, tipo_pantalla || null, marca || null, modelo || null, id_estado, id_cliente]
  );
  await execute(
    `INSERT INTO HISTORIAL_EQUIPO (id_equipo, id_usuario, tipo_evento, descripcion, ubicacion)
     VALUES (?, ?, 'CREACIÓN', ?, 'Almacén principal')`,
    [result.insertId, req.user.sub, `Equipo ${serial} registrado en el sistema.`]
  );
  await registrarBitacora({ idUsuario: req.user.sub, accion: 'Creación de equipo', tabla: 'EQUIPO', registro: String(result.insertId), detalles: serial });
  await crearNotificacion({ titulo: 'Nuevo equipo registrado', mensaje: `Se registró el equipo serial ${serial}.`, tipo: 'success', entidadTipo: 'equipo', entidadId: result.insertId });
  res.status(201).json({ message: 'Equipo registrado correctamente.', id: result.insertId });
}
export async function actualizarEquipo(req, res) {
  const { serial, procesador, ram, ssd, tipo_pantalla, marca, modelo, id_estado, id_cliente } = req.body;
  await execute(
    `UPDATE EQUIPO SET serial=?, procesador=?, ram=?, ssd=?, tipo_pantalla=?, marca=?, modelo=?, id_estado=?, id_cliente=? WHERE id_equipo=?`,
    [serial, procesador || null, ram || null, ssd || null, tipo_pantalla || null, marca || null, modelo || null, id_estado, id_cliente, req.params.id]
  );
  await execute(
    `INSERT INTO HISTORIAL_EQUIPO (id_equipo, id_usuario, tipo_evento, descripcion, ubicacion)
     VALUES (?, ?, 'ACTUALIZACIÓN', ?, 'Gestión de inventario')`,
    [req.params.id, req.user.sub, `Equipo ${serial} actualizado.`]
  );
  await registrarBitacora({ idUsuario: req.user.sub, accion: 'Actualización de equipo', tabla: 'EQUIPO', registro: String(req.params.id), detalles: serial });
  res.json({ message: 'Equipo actualizado correctamente.' });
}
export async function cambiarEstadoEquipo(req, res) {
  await execute(`UPDATE EQUIPO SET id_estado=? WHERE id_equipo=?`, [req.body.id_estado, req.params.id]);
  const estado = await query(`SELECT nombre_estado FROM ESTADO_EQUIPO WHERE id_estado=?`, [req.body.id_estado]);
  const equipo = await query(`SELECT serial FROM EQUIPO WHERE id_equipo=?`, [req.params.id]);
  await execute(
    `INSERT INTO HISTORIAL_EQUIPO (id_equipo, id_usuario, tipo_evento, descripcion, ubicacion)
     VALUES (?, ?, 'CAMBIO_ESTADO', ?, ?)`,
    [req.params.id, req.user.sub, `Estado cambiado a ${estado[0]?.nombre_estado}.`, req.body.ubicacion || 'Sin ubicación']
  );
  await registrarBitacora({ idUsuario: req.user.sub, accion: 'Cambio de estado de equipo', tabla: 'EQUIPO', registro: String(req.params.id), detalles: `${equipo[0]?.serial || 'Equipo'} -> ${estado[0]?.nombre_estado || ''}` });
  await crearNotificacion({ titulo: 'Cambio de estado', mensaje: `El equipo ${equipo[0]?.serial || req.params.id} cambió a estado ${estado[0]?.nombre_estado || ''}.`, tipo: 'warning', entidadTipo: 'equipo', entidadId: Number(req.params.id) });
  res.json({ message: 'Estado del equipo actualizado correctamente.' });
}
