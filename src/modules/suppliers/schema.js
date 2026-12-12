import { z } from 'zod';

const positive = z.string().regex(/^[0-9]+$/).transform(Number).pipe(z.int().min(1).max(2147483647));
const params = z.strictObject({ supplierId: positive });
const type = z.enum(['TRANSPORTE', 'HOSPEDAJE']);

// Mide el nombre almacenado en puntos de código, incluidos caracteres suplementarios.
const validName = value => value.isWellFormed() && [...value].length <= 150;
const name = z.string().trim().min(1).toUpperCase().normalize('NFC').refine(validName);
const fields = z.strictObject({
	commercialName: name,
	type,
	contactName: name.nullish(),
	phone: z.string().regex(/^[0-9]{10}$/).nullish(),
	email: z.email().max(150).nullish(),
});

// Permite retirar el último dato de contacto mediante un null explícito.
const hasChanges = body => Object.keys(body).length > 0;

export const create = z.object({ body: fields });
export const update = z.object({ params, body: fields.partial().refine(hasChanges) });
export const getById = z.object({ params });
export const list = z.object({
	query: z.strictObject({
		id: positive.optional(),
		commercialName: name.optional(),
		type: type.optional(),
		isActive: z.stringbool({ truthy: ['true'], falsy: ['false'] }).default(true),
		page: positive.default(1),
		pageSize: positive.pipe(z.number().max(100)).default(20),
	}),
});
