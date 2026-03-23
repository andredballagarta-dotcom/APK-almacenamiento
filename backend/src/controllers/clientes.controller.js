import { body, param } from 'express-validator';
import { execute, query } from '../config/db.js';
import { registrarBitacora } from '../services/bitacora.service.js';

export const clienteValidation = [
  body('nombre_cliente').notEmpty().withMessage('El nombre del cliente es obligatorio.'),
  body('nit_documento').notEmpty().withMessage('El NIT o documento es obligatorio.')
];
export const idValidation = [param('id').isInt().withMessage('Id inválido.')];

export async function listarClientes(req, res) {
  const search = req.query.search?.trim();
  let sql = `SELECT * FROM CLIENTE`;
  const params = [];
  if (search) {
    sql += ` WHERE nombre_cliente LIKE ? OR nit_documento LIKE ? OR correo LIKE ?`;
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  sql += ` ORDER BY id_cliente DESC`;
  const rows = await query(sql, params);
  res.json(rows);
}

export async function crearCliente(req, res) {
  const { nombre_cliente, nit_documento, direccion, telefono, correo, estado = 'activo' } = req.body;
  const result = await execute(
    `INSERT INTO CLIENTE (nombre_cliente, nit_documento, direccion, telefono, correo, estado)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [nombre_cliente, nit_documento, direccion || null, telefono || null, correo || null, estado]
  );
  await registrarBitacora({ idUsuario: req.user.sub, accion: 'Creación de cliente', tabla: 'CLIENTE', registro: String(result.insertId), detalles: nombre_cliente });
  res.status(201).json({ message: 'Cliente creado correctamente.', id: result.insertId });
}

export async function actualizarCliente(req, res) {
  const { nombre_cliente, nit_documento, direccion, telefono, correo, estado = 'activo' } = req.body;
  await execute(
    `UPDATE CLIENTE SET nombre_cliente=?, nit_documento=?, direccion=?, telefono=?, correo=?, estado=? WHERE id_cliente=?`,
    [nombre_cliente, nit_documento, direccion || null, telefono || null, correo || null, estado, req.params.id]
  );
  await registrarBitacora({ idUsuario: req.user.sub, accion: 'Actualización de cliente', tabla: 'CLIENTE', registro: String(req.params.id), detalles: nombre_cliente });
  res.json({ message: 'Cliente actualizado correctamente.' });
}

export async function inactivarCliente(req, res) {
  await execute(`UPDATE CLIENTE SET estado='inactivo' WHERE id_cliente=?`, [req.params.id]);
  await registrarBitacora({ idUsuario: req.user.sub, accion: 'Inactivación de cliente', tabla: 'CLIENTE', registro: String(req.params.id) });
  res.json({ message: 'Cliente inactivado correctamente.' });
}
