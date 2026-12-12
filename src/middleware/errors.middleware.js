import { DatabaseConfigurationError } from '../config/db/db.client.js';
import { connectionCodes, errors } from '../config/errors/errors.config.js';

// Envía solo el mensaje público definido por la aplicación.
export const sendError = (res, { status, message }) => res.status(status).json({ error: message });

// Aplica los errores del módulo y los contratos comunes de la API.
export const handleErrors = moduleErrors => {
	// Conserva los cuatro argumentos que Express requiere para reconocer errores.
	return (err, req, res, next) => {
		if (res.headersSent) return next(err);

		const mapped = moduleErrors?.get(err.code);
		if (mapped) return sendError(res, mapped);
		if (err instanceof DatabaseConfigurationError || connectionCodes.has(err.code)) {
			return sendError(res, errors.unavailable);
		}
		if (err.type === 'entity.parse.failed') return sendError(res, errors.invalidJson);
		if (Number.isInteger(err.status) && err.status >= 400 && err.status < 500) {
			return sendError(res, { ...errors.invalidRequest, status: err.status });
		}

		console.error('Error interno del servidor', req.method, req.route?.path);
		return sendError(res, errors.internal);
	};
};
