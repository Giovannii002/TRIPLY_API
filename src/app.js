import express from 'express';
import { config } from './config/env/env.client.js';
import congregations from './modules/congregations/routes.js';
import people from './modules/people/routes.js';
import suppliers from './modules/suppliers/routes.js';
import { congregationErrors, errors, peopleErrors, supplierErrors } from './config/errors/errors.config.js';
import { handleErrors, sendError } from './middleware/errors.middleware.js';

const app = express();

app.disable('x-powered-by');

if (config.env.nodeEnv === 'development') {
	const { default: morgan } = await import('morgan');
	// Omite la cadena de consulta al registrar la ruta.
	morgan.token('path', (req) => req.path);
	app.use(morgan(':method :path :status :response-time ms'));
}

app.use(express.json());

// GET WELCOME MESSAGE
app.get('/',
	// Confirma que la API recibe peticiones.
	(req, res) => {
		res.json({ message: 'Bienvenido a TRIPLY API' });
	}
);

// GET HEALTH STATUS
app.get('/health',
	// Informa la salud del proceso sin depender de MariaDB.
	(req, res) => {
		res.json({ status: 'ok' });
	}
);

app.use('/congregations', congregations, handleErrors(congregationErrors));
if (config.env.nodeEnv === 'development') {
	app.use('/people', people, handleErrors(peopleErrors));
	app.use('/suppliers', suppliers, handleErrors(supplierErrors));
}

// Responde a rutas sin manejador registrado.
app.use((req, res) => sendError(res, errors.routeNotFound));
app.use(handleErrors());

export default app;
