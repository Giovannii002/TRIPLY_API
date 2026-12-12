import { z } from 'zod';

const id = z.int().min(1).max(2147483647);
const queryId = z.string().regex(/^[0-9]+$/).transform(Number).pipe(id);
const params = z.strictObject({ personId: queryId });

// Cuenta puntos de código después de normalizar y convertir a mayúsculas.
const validName = value => value.isWellFormed() && [...value].length <= 100;
const name = z.string().trim().min(1).toUpperCase().normalize('NFC').refine(validName);

// Compara fechas de calendario sin desplazar el día de nacimiento por la zona horaria.
const validDate = value => value >= '1000-01-01' && value <= new Date().toISOString().slice(0, 10);
const fields = z.strictObject({
	firstName: name,
	paternalLastName: name,
	maternalLastName: name,
	sex: z.enum(['HOMBRE', 'MUJER']),
	congregationId: id,
	birthDate: z.iso.date().refine(validDate).nullable().optional(),
	phone: z.string().regex(/^[0-9]{10}$/).nullable().optional(),
	confirmHomonym: z.boolean().optional(),
});

// La confirmación por sí sola no constituye una modificación.
const hasChanges = ({ confirmHomonym, ...changes }) => Object.keys(changes).length > 0;

export const create = z.object({ body: fields });
export const getById = z.object({ params });
export const update = z.object({
	params,
	body: fields.partial().extend({ isActive: z.boolean().optional() }).refine(hasChanges),
});

export const list = z.object({
	query: z.strictObject({
		id: queryId.optional(),
		firstName: name.optional(),
		lastName: name.optional(),
		congregationId: queryId.optional(),
		isActive: z.stringbool({ truthy: ['true'], falsy: ['false'] }).default(true),
		page: queryId.default(1),
		pageSize: queryId.pipe(z.number().max(100)).default(20),
	}),
});
