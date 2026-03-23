import { query } from '../config/db.js';
export async function getDashboard(req, res) {
  const clientes = await query(`SELECT COUNT(*) AS total FROM CLIENTE WHERE estado='activo'`);
  const equipos = await query(`SELECT COUNT(*) AS total FROM EQUIPO`);
  const usuarios = await query(`SELECT COUNT(*) AS total FROM USUARIO WHERE estado='activo'`);
  const estados = await query(`
    SELECT ee.nombre_estado, COUNT(e.id_equipo) AS total
    FROM ESTADO_EQUIPO ee
    LEFT JOIN EQUIPO e ON e.id_estado = ee.id_estado
    GROUP BY ee.id_estado, ee.nombre_estado
    ORDER BY ee.nombre_estado
  `);
  const ordenesTrabajo = await query(`SELECT estado_orden, COUNT(*) AS total FROM ORDEN_TRABAJO GROUP BY estado_orden ORDER BY total DESC`);
  const actividadReciente = await query(`
    SELECT b.id_bitacora, b.fecha_hora, b.accion_realizada, b.tabla_afectada, b.registro_afectado, u.nombre_usuario
    FROM BITACORA b
    INNER JOIN USUARIO u ON u.id_usuario = b.id_usuario
    ORDER BY b.fecha_hora DESC LIMIT 8
  `);
  res.json({
    resumen: {
      clientes: clientes[0]?.total || 0,
      equipos: equipos[0]?.total || 0,
      usuarios: usuarios[0]?.total || 0,
      estados: estados.length
    },
    estados,
    ordenesTrabajo,
    actividadReciente,
    usuario: req.user
  });
}
