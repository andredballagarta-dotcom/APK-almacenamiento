import { app } from './app.js';
import { env } from './config/env.js';
import { query } from './config/db.js';
import { asegurarTablaNotificaciones } from './services/notificacion.service.js';
import { asegurarTablaDispositivosPush } from './services/push-token.service.js';

async function bootstrap() {
  await query('SELECT 1');
  await asegurarTablaNotificaciones();
  await asegurarTablaDispositivosPush();

  app.listen(env.port, () => {
    console.log(`Servidor API escuchando en http://localhost:${env.port}`);
  });
}

bootstrap().catch((error) => {
  console.error('No fue posible iniciar el backend:', error.message);
  process.exit(1);
});
