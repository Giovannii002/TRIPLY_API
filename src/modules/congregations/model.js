import { getDatabase, retryWrite } from '../../config/db/db.client.js';

// Crea una congregación con sus valores iniciales.
export const insert = data => getDatabase().congregation.create({ data });

// Ordena el catálogo por nombre según la collation de MariaDB.
export const findByStatus = isActive => getDatabase().congregation.findMany({
	where: { isActive },
	orderBy: { name: 'asc' },
});

// Permite consultar también las congregaciones inactivas.
export const findById = id => getDatabase().congregation.findUniqueOrThrow({ where: { id } });

// Bloquea primero la congregación para incluir las altas confirmadas antes de su baja.
const deactivate = async (db, id, data) => {
	const congregation = await db.congregation.update({ where: { id }, data });
	await db.person.updateMany({
		where: { congregationId: id, isActive: true },
		data: { isActive: false },
	});
	return congregation;
};

// Reintenta la operación completa si otra escritura provoca un conflicto.
export const update = (id, data) => {
	const db = getDatabase();
	// El renombrado y la reactivación solo afectan a la congregación.
	return retryWrite(() => {
		if (data.isActive !== false) return db.congregation.update({ where: { id }, data });
		// Cada intento de baja debe volver a consultar las afiliaciones vigentes.
		return db.$transaction(tx => deactivate(tx, id, data), { isolationLevel: 'Serializable' });
	});
};
