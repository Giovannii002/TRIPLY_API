import { z } from 'zod';

// Cuenta puntos de código para admitir caracteres que ocupan dos unidades UTF-16.
const validName = value => value.isWellFormed() && [...value].length <= 150;
const name = z.string().trim().min(1).refine(validName);

const params = z.strictObject({
	congregationId: z.string().regex(/^[0-9]+$/).transform(Number).pipe(z.int().min(1).max(2147483647)),
});

export const create = z.object({ body: z.strictObject({ name }) });
export const list = z.object({ query: z.strictObject({}) });
export const getById = z.object({ params });

// Exige al menos un cambio, incluso cuando el nuevo estado sea false.
const hasChanges = data => data.name !== undefined || data.isActive !== undefined;

export const update = z.object({
	params,
	body: z.strictObject({
		name: name.optional(),
		isActive: z.boolean().optional(),
	}).refine(hasChanges),
});
