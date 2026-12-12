import * as services from './services.js';

// Devuelve la congregación creada con el identificador asignado.
export const create = async (req, res) => {
	const created = await services.create(res.locals.validated.body);
	res.status(201).json(created);
};

// Responde con el catálogo disponible para selección.
export const list = async (req, res) => {
	res.json(await services.listActive());
};

// Permite consultar también los registros desactivados.
export const getById = async (req, res) => {
	const { congregationId } = res.locals.validated.params;
	res.json(await services.getById(congregationId));
};

// Devuelve el registro después de aplicar los campos recibidos.
export const update = async (req, res) => {
	const { params, body } = res.locals.validated;
	res.json(await services.update(params.congregationId, body));
};
