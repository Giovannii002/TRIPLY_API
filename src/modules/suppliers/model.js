import { getDatabase } from '../../config/db/db.client.js';

// El índice compuesto resuelve también las altas simultáneas.
export const insert = data => getDatabase().supplier.create({ data });

// Mantiene el orden entre páginas cuando se comparte el nombre comercial.
export const search = ({ page, pageSize, ...where }) => getDatabase().supplier.findMany({
	where,
	orderBy: [{ commercialName: 'asc' }, { type: 'asc' }, { id: 'asc' }],
	skip: (page - 1) * pageSize,
	take: pageSize,
});

// Propaga la ausencia del ID al manejador de errores del módulo.
export const findById = id => getDatabase().supplier.findUniqueOrThrow({ where: { id } });

// Aplica nombre, tipo y contacto en una sola escritura.
export const update = (id, data) => getDatabase().supplier.update({ where: { id }, data });
