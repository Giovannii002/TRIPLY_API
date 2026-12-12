import { getDatabase, retryWrite } from '../../config/db/db.client.js';

// Mantiene las comprobaciones de identidad y afiliación hasta confirmar la escritura.
export const write = operation => {
	// Cada intento abre una transacción con una lectura actualizada.
	return retryWrite(() => getDatabase().$transaction(operation, { isolationLevel: 'Serializable' }));
};

// Recupera el registro completo, también para calcular el nombre tras una edición parcial.
export const findById = (id, db = getDatabase()) => db.person.findUniqueOrThrow({ where: { id } });

// Lee el estado de destino dentro de la transacción de escritura.
export const findCongregation = (db, id) => db.congregation.findUnique({
	where: { id }, select: { isActive: true },
});

// Busca otra identidad con el mismo nombre sin restringir estado o afiliación.
export const findHomonym = (db, { firstName, paternalLastName, maternalLastName }, id) =>
	db.person.findFirst({
		where: { firstName, paternalLastName, maternalLastName, ...(id && { id: { not: id } }) },
		select: { id: true },
	});

// Convierte la fecha sin hora al formato que espera Prisma.
export const save = (db, id, changes) => {
	const data = { ...changes };
	if (data.birthDate) data.birthDate = new Date(data.birthDate);
	return id ? db.person.update({ where: { id }, data }) : db.person.create({ data });
};

// Agrupa ambos apellidos bajo el mismo filtro y desempata por ID entre páginas.
export const search = ({ lastName, page, pageSize, ...filters }) => {
	const where = { ...filters };
	if (lastName) where.OR = [{ paternalLastName: lastName }, { maternalLastName: lastName }];
	return getDatabase().person.findMany({
		where,
		orderBy: [{ paternalLastName: 'asc' }, { maternalLastName: 'asc' }, { firstName: 'asc' }, { id: 'asc' }],
		skip: (page - 1) * pageSize,
		take: pageSize,
	});
};
