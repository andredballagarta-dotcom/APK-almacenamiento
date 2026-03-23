import { execute, query } from '../config/db.js';

export async function asegurarTablaDispositivosPush() {
  await execute(`
    CREATE TABLE IF NOT EXISTS DISPOSITIVO_PUSH (
      id_dispositivo_push INT AUTO_INCREMENT PRIMARY KEY,
      id_usuario INT NOT NULL,
      expo_push_token VARCHAR(255) NOT NULL UNIQUE,
      plataforma VARCHAR(30) DEFAULT 'android',
      dispositivo VARCHAR(120),
      activo TINYINT(1) NOT NULL DEFAULT 1,
      ultimo_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_dispositivo_push_usuario
        FOREIGN KEY (id_usuario) REFERENCES USUARIO(id_usuario)
        ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
}

export async function registrarDispositivoPush({ idUsuario, expoPushToken, plataforma = 'android', dispositivo = null }) {
  await execute(
    `INSERT INTO DISPOSITIVO_PUSH (id_usuario, expo_push_token, plataforma, dispositivo, activo, ultimo_registro)
     VALUES (?, ?, ?, ?, 1, NOW())
     ON DUPLICATE KEY UPDATE
       id_usuario = VALUES(id_usuario),
       plataforma = VALUES(plataforma),
       dispositivo = VALUES(dispositivo),
       activo = 1,
       ultimo_registro = NOW()`,
    [idUsuario, expoPushToken, plataforma, dispositivo]
  );
}

export async function listarTokensActivos() {
  return query(`SELECT expo_push_token FROM DISPOSITIVO_PUSH WHERE activo = 1`);
}

export async function desactivarToken(expoPushToken) {
  await execute(`UPDATE DISPOSITIVO_PUSH SET activo = 0 WHERE expo_push_token = ?`, [expoPushToken]);
}
