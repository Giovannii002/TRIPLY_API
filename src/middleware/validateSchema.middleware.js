import { errors } from '../config/errors/errors.config.js';
import { sendError } from './errors.middleware.js';

// Prepara el validador de una ruta con su esquema de entrada.
export const validateSchema = schema => {
	// Detiene solicitudes inválidas y entrega al controlador solo los datos procesados.
	return (req, res, next) => {
		const result = schema.safeParse({ params: req.params, query: req.query, body: req.body });
		if (!result.success) {
			return sendError(res, errors.invalidRequest);
		}

		res.locals.validated = result.data;
		next();
	};
};
