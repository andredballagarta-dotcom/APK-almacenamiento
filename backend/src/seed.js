import bcrypt from 'bcryptjs';
import { execute, query } from './config/db.js';
import { permissionsCatalog, rolePermissions } from './utils/permissions.js';
import { asegurarTablaNotificaciones } from './services/notificacion.service.js';
import { asegurarTablaDispositivosPush } from './services/push-token.service.js';

async function seed() {
  await asegurarTablaNotificaciones();
  await asegurarTablaDispositivosPush();

  for (const [nombre, descripcion] of permissionsCatalog) {
    await execute(`INSERT IGNORE INTO PERMISO (nombre_permiso, descripcion) VALUES (?, ?)`, [nombre, descripcion]);
  }

  for (const [nombre, descripcion] of [
    ['Almacenado', 'Equipo almacenado en bodega'],
    ['En reparación', 'Equipo en proceso técnico'],
    ['En alistamiento', 'Equipo siendo preparado'],
    ['Listo para salida', 'Equipo listo para ser entregado']
  ]) {
    await execute(`INSERT IGNORE INTO ESTADO_EQUIPO (nombre_estado, descripcion) VALUES (?, ?)`, [nombre, descripcion]);
  }

  let admin = await query(`SELECT id_usuario FROM USUARIO WHERE nombre_usuario='admin' LIMIT 1`);
  let adminId = admin[0]?.id_usuario;
  if (!adminId) {
    const hash = await bcrypt.hash('admin123', 10);
    const result = await execute(`INSERT INTO USUARIO (nombre_usuario, contraseña, tipo_usuario, estado) VALUES ('admin', ?, 'administrador', 'activo')`, [hash]);
    adminId = result.insertId;
  }

  const permisoRows = await query(`SELECT id_permiso, nombre_permiso FROM PERMISO`);
  const permisosByName = Object.fromEntries(permisoRows.map((p) => [p.nombre_permiso, p.id_permiso]));

  for (const [nombre, pass, tipo] of [
    ['recepcion', 'recepcion123', 'recepcionista'],
    ['almacen', 'almacen123', 'almacenista'],
    ['tecnico', 'tecnico123', 'tecnico']
  ]) {
    const existing = await query(`SELECT id_usuario FROM USUARIO WHERE nombre_usuario=? LIMIT 1`, [nombre]);
    let userId = existing[0]?.id_usuario;
    if (!userId) {
      const hash = await bcrypt.hash(pass, 10);
      const result = await execute(`INSERT INTO USUARIO (nombre_usuario, contraseña, tipo_usuario, estado) VALUES (?, ?, ?, 'activo')`, [nombre, hash, tipo]);
      userId = result.insertId;
    }
    for (const permName of rolePermissions[tipo] || []) {
      await execute(`INSERT IGNORE INTO USUARIO_PERMISO (id_usuario, id_permiso) VALUES (?, ?)`, [userId, permisosByName[permName]]);
    }
  }

  for (const permName of rolePermissions.administrador) {
    await execute(`INSERT IGNORE INTO USUARIO_PERMISO (id_usuario, id_permiso) VALUES (?, ?)`, [adminId, permisosByName[permName]]);
  }

  await execute(`INSERT IGNORE INTO CLIENTE (id_cliente, nombre_cliente, nit_documento, direccion, telefono, correo, estado) VALUES
     (1, 'Eleodora SAS', '900100200', 'Bogotá D.C.', '3000000000', 'contacto@eleodora.com', 'activo'),
     (2, 'Tecnología Andina', '800200300', 'Medellín', '3011111111', 'soporte@tecnologiaandina.com', 'activo')`);

  await execute(`INSERT IGNORE INTO EQUIPO (id_equipo, serial, procesador, ram, ssd, tipo_pantalla, marca, modelo, id_estado, id_cliente) VALUES
      (1, 'EQ-1001', 'Intel i5', '16 GB', '512 GB', 'LED 14"', 'Dell', 'Latitude 5420', 1, 1),
      (2, 'EQ-1002', 'Ryzen 5', '8 GB', '256 GB', 'IPS 15.6"', 'Lenovo', 'ThinkPad E14', 2, 2)`);

  await execute(`INSERT IGNORE INTO ORDEN_COMPRA (id_orden_compra, numero_orden, id_cliente, valor_total, observaciones) VALUES
      (1, 'OC-2026-001', 1, 3500000, 'Compra inicial de equipos'),
      (2, 'OC-2026-002', 2, 2800000, 'Reposición de inventario')`);

  const tecnico = await query(`SELECT id_usuario FROM USUARIO WHERE nombre_usuario='tecnico' LIMIT 1`);
  const tecnicoId = tecnico[0]?.id_usuario || adminId;

  await execute(`INSERT IGNORE INTO ORDEN_TRABAJO (id_orden_trabajo, numero_orden, tipo_orden, id_equipo, id_tecnico, descripcion, estado_orden) VALUES
      (1, 'OT-2026-001', 'Reparación', 2, ?, 'Cambio de teclado y limpieza general', 'Pendiente')`, [tecnicoId]);

  await execute(`INSERT IGNORE INTO HISTORIAL_EQUIPO (id_historial, id_equipo, id_usuario, tipo_evento, descripcion, ubicacion) VALUES
      (1, 1, ?, 'CREACIÓN', 'Equipo creado en la carga inicial.', 'Almacén principal'),
      (2, 2, ?, 'CAMBIO_ESTADO', 'Equipo enviado a reparación.', 'Mesa técnica')`, [adminId, adminId]);

  console.log('Seed ejecutado correctamente.');
  console.log('Usuarios base: admin/admin123 | recepcion/recepcion123 | almacen/almacen123 | tecnico/tecnico123');
  process.exit(0);
}
seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
