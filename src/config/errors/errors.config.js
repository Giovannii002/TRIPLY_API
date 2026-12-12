export const errors = {
	invalidRequest: { status: 400, message: 'Solicitud inválida' },
	invalidJson: { status: 400, message: 'JSON inválido' },
	routeNotFound: { status: 404, message: 'Ruta no encontrada' },
	unavailable: { status: 503, message: 'Base de datos no disponible' },
	internal: { status: 500, message: 'Error interno del servidor' },
};

const connectionCodes = new Set([
	'P1000', 'P1001', 'P1002', 'P1003', 'P1008', 'P1010', 'P1017', 'P2024', 'P2037',
]);

// Prisma agrupa bajo P2039 fallos distintos del adaptador de MariaDB.
const mariadbCode = err => err.code === 'P2039' && Number(err.meta?.driverAdapterError?.cause?.originalCode);

// Reconoce el tiempo de espera del pool sin confundirlo con una restricción SQL.
export const isConnectionError = err => connectionCodes.has(err.code)
	|| mariadbCode(err) === 45028;

// Detecta interbloqueos y cambios concurrentes de una fila leída por la transacción.
export const isWriteConflict = err => err.code === 'P2034' || mariadbCode(err) === 1020;

export const congregationErrors = new Map([
	['P2002', { status: 409, message: 'Ya existe una congregación con ese nombre' }],
	['P2025', { status: 404, message: 'Congregación no encontrada' }],
]);

export const supplierErrors = new Map([
	['P2002', { status: 409, message: 'Ya existe un proveedor con ese nombre comercial y tipo' }],
	['P2025', { status: 404, message: 'Proveedor no encontrado' }],
]);

// Crea un error por operación sin incluir datos personales en el diagnóstico.
const failure = code => {
	// Conserva la pila de la petición que originó el fallo.
	return () => Object.assign(new Error(code), { code });
};

export const peopleFailures = {
	missingCongregation: failure('MISSING_CONGREGATION'),
	inactiveCongregation: failure('INACTIVE_CONGREGATION'),
	homonym: failure('HOMONYM'),
};

export const peopleErrors = new Map([
	['P2025', { status: 404, message: 'Persona no encontrada' }],
	['MISSING_CONGREGATION', congregationErrors.get('P2025')],
	['INACTIVE_CONGREGATION', { status: 409, message: 'La congregación está inactiva' }],
	['HOMONYM', { status: 409, message: 'Ya existe una persona con ese nombre completo. Confirma si es otra persona.' }],
]);
