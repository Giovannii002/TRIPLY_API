import { config } from './config/env/env.client.js';
import app from './app.js';

const { port } = config.env;

if (!Number.isInteger(port) || port < 1 || port > 65535) {
	throw new Error('PORT debe ser un entero entre 1 y 65535');
}

// Anuncia el puerto una vez que el servidor acepta conexiones.
const server = app.listen(port, () => {
	console.log(`TRIPLY API disponible en http://localhost:${port}`);
});

// Indica al proceso que el arranque falló.
server.on('error', (error) => {
	console.error('No se pudo iniciar TRIPLY API:', error.message);
	process.exitCode = 1;
});
