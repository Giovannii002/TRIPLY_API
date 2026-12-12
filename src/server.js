import { config } from './config/env/env.client.js';
import app from './app.js';

const { port } = config.env;

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT debe ser un entero entre 1 y 65535');
}

const server = app.listen(port, () => {
  console.log(`TRIPLY API disponible en http://localhost:${port}`);
});

server.on('error', (error) => {
  console.error('No se pudo iniciar TRIPLY API:', error.message);
  process.exitCode = 1;
});
