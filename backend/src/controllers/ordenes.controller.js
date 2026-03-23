import { body, param } from 'express-validator';
import { execute, query } from '../config/db.js';
import { registrarBitacora } from '../services/bitacora.service.js';
import { crearNotificacion } from '../services/notificacion.service.js';

export const ordenCompraValidation = [
  body('numero_orden').notEmpty().withMessage('Número de orden requerido.'),
  body('id_cliente').isInt().withMessage('Cliente requerido.')
];
export const ordenTrabajoValidation = [
  body('numero_orden').notEmpty().withMessage('Número de orden requerido.'),
  body('tipo_orden').notEmpty().withMessage('Tipo de orden requerido.'),
  body('id_equipo').isInt().withMessage('Equipo requerido.'),
  body('id_tecnico').isInt().withMessage('Técnico requerido.'),
  body('estado_orden').notEmpty().withMessage('Estado de orden requerido.')
];
export const idValidation = [param('id').isInt().withMessage('Id inválido.')];

export async function listarOrdenesCompra(_req, res) {
  const rows = await query(`SELECT oc.*, c.nombre_cliente FROM ORDEN_COMPRA oc INNER JOIN CLIENTE c ON c.id_cliente = oc.id_cliente ORDER BY oc.id_orden_compra DESC`);
  res.json(rows);
}
export async function crearOrdenCompra(req, res) {
  const { numero_orden, id_cliente, valor_total, observaciones } = req.body;
  const result = await execute(
    `INSERT INTO ORDEN_COMPRA (numero_orden, id_cliente, valor_total, observaciones) VALUES (?, ?, ?, ?)`,
    [numero_orden, id_cliente, valor_total || 0, observaciones || null]
  );
  await registrarBitacora({ idUsuario: req.user.sub, accion: 'Creación de orden de compra', tabla: 'ORDEN_COMPRA', registro: String(result.insertId), detalles: numero_orden });
  await crearNotificacion({ titulo: 'Nueva orden de compra', mensaje: `Se registró la orden de compra ${numero_orden}.`, tipo: 'info', entidadTipo: 'orden_compra', entidadId: result.insertId });
  res.status(201).json({ message: 'Orden de compra creada correctamente.' });
}
export async function listarOrdenesTrabajo(_req, res) {
  const rows = await query(
    `SELECT ot.*, e.serial, u.nombre_usuario AS tecnico
     FROM ORDEN_TRABAJO ot
     INNER JOIN EQUIPO e ON e.id_equipo = ot.id_equipo
     INNER JOIN USUARIO u ON u.id_usuario = ot.id_tecnico
     ORDER BY ot.id_orden_trabajo DESC`
  );
  res.json(rows);
}
export async function crearOrdenTrabajo(req, res) {
  const { numero_orden, tipo_orden, fecha_estimada, id_equipo, id_tecnico, descripcion, estado_orden } = req.body;
  const result = await execute(
    `INSERT INTO ORDEN_TRABAJO (numero_orden, tipo_orden, fecha_estimada, id_equipo, id_tecnico, descripcion, estado_orden) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [numero_orden, tipo_orden, fecha_estimada || null, id_equipo, id_tecnico, descripcion || null, estado_orden]
  );
  await registrarBitacora({ idUsuario: req.user.sub, accion: 'Creación de orden de trabajo', tabla: 'ORDEN_TRABAJO', registro: String(result.insertId), detalles: numero_orden });
  await crearNotificacion({ titulo: 'Nueva orden de trabajo', mensaje: `Se asignó la orden ${numero_orden}.`, tipo: 'info', entidadTipo: 'orden_trabajo', entidadId: result.insertId });
  res.status(201).json({ message: 'Orden de trabajo creada correctamente.' });
}
export async function actualizarOrdenTrabajo(req, res) {
  const { numero_orden, tipo_orden, fecha_estimada, id_equipo, id_tecnico, descripcion, estado_orden } = req.body;
  await execute(
    `UPDATE ORDEN_TRABAJO SET numero_orden=?, tipo_orden=?, fecha_estimada=?, id_equipo=?, id_tecnico=?, descripcion=?, estado_orden=? WHERE id_orden_trabajo=?`,
    [numero_orden, tipo_orden, fecha_estimada || null, id_equipo, id_tecnico, descripcion || null, estado_orden, req.params.id]
  );
  await registrarBitacora({ idUsuario: req.user.sub, accion: 'Actualización de orden de trabajo', tabla: 'ORDEN_TRABAJO', registro: String(req.params.id) });
  res.json({ message: 'Orden de trabajo actualizada correctamente.' });
}
