export const errors = {
	invalidRequest: { status: 400, message: 'Solicitud inválida' },
	invalidJson: { status: 400, message: 'JSON inválido' },
	routeNotFound: { status: 404, message: 'Ruta no encontrada' },
	unavailable: { status: 503, message: 'Base de datos no disponible' },
	internal: { status: 500, message: 'Error interno del servidor' },
};

export const connectionCodes = new Set([
	'P1000', 'P1001', 'P1002', 'P1003', 'P1008', 'P1010', 'P1017', 'P2024', 'P2037', 'P2039',
]);

export const congregationErrors = new Map([
	['P2002', { status: 409, message: 'Ya existe una congregación con ese nombre' }],
	['P2025', { status: 404, message: 'Congregación no encontrada' }],
]);
