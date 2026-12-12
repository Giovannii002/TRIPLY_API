import { getDatabase } from '../../config/db/db.client.js';

// Crea una congregación con sus valores iniciales.
export const insert = data => getDatabase().congregation.create({ data });

// Ordena el catálogo por nombre según la collation de MariaDB.
export const findByStatus = isActive => getDatabase().congregation.findMany({
	where: { isActive },
	orderBy: { name: 'asc' },
});

// Permite consultar también las congregaciones inactivas.
export const findById = id => getDatabase().congregation.findUniqueOrThrow({ where: { id } });

// Actualiza únicamente los campos recibidos.
export const update = (id, data) => getDatabase().congregation.update({ where: { id }, data });
