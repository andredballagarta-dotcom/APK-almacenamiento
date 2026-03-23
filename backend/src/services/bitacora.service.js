import { execute } from '../config/db.js';
export async function registrarBitacora({ idUsuario, accion, tabla, registro, detalles }) {
  await execute(
    `INSERT INTO BITACORA (id_usuario, accion_realizada, tabla_afectada, registro_afectado)
     VALUES (?, ?, ?, ?)`,
    [idUsuario, detalles ? `${accion} - ${detalles}` : accion, tabla || null, registro || null]
  );
}
