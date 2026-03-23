import { execute, query } from '../config/db.js';
import { desactivarToken, listarTokensActivos } from './push-token.service.js';

export async function asegurarTablaNotificaciones() {
  await execute(`
    CREATE TABLE IF NOT EXISTS NOTIFICACION (
      id_notificacion INT AUTO_INCREMENT PRIMARY KEY,
      titulo VARCHAR(150) NOT NULL,
      mensaje TEXT NOT NULL,
      tipo VARCHAR(30) NOT NULL DEFAULT 'info',
      entidad_tipo VARCHAR(50),
      entidad_id INT,
      leida TINYINT(1) NOT NULL DEFAULT 0,
      creada_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
}

function chunkArray(items, size = 100) {
  const chunks = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
}

async function enviarPushExpo({ titulo, mensaje, tipo = 'info', entidadTipo = null, entidadId = null }) {
  try {
    const tokenRows = await listarTokensActivos();
    const tokens = tokenRows.map((row) => row.expo_push_token).filter(Boolean);

    if (!tokens.length) return;

    const messages = tokens.map((token) => ({
      to: token,
      title: titulo,
      body: mensaje,
      sound: 'default',
      data: {
        tipo,
        entidadTipo,
        entidadId
      }
    }));

    for (const group of chunkArray(messages, 100)) {
      const response = await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'accept-encoding': 'gzip, deflate',
          'content-type': 'application/json'
        },
        body: JSON.stringify(group)
      });

      const payload = await response.json().catch(() => ({}));
      const tickets = Array.isArray(payload?.data) ? payload.data : [];

      tickets.forEach((ticket, index) => {
        const expoPushToken = group[index]?.to;
        if (ticket?.details?.error === 'DeviceNotRegistered' && expoPushToken) {
          desactivarToken(expoPushToken).catch(() => {});
        }
      });
    }
  } catch {
    // la notificación se conserva en BD incluso si el push falla
  }
}

export async function crearNotificacion({ titulo, mensaje, tipo = 'info', entidadTipo = null, entidadId = null }) {
  await execute(
    `INSERT INTO NOTIFICACION (titulo, mensaje, tipo, entidad_tipo, entidad_id) VALUES (?, ?, ?, ?, ?)`,
    [titulo, mensaje, tipo, entidadTipo, entidadId]
  );

  await enviarPushExpo({ titulo, mensaje, tipo, entidadTipo, entidadId });
}

export async function listarNotificaciones(limit = 50) {
  return query(`SELECT * FROM NOTIFICACION ORDER BY creada_en DESC LIMIT ?`, [Number(limit)]);
}

export async function marcarLeida(id) {
  await execute(`UPDATE NOTIFICACION SET leida = 1 WHERE id_notificacion = ?`, [id]);
}
