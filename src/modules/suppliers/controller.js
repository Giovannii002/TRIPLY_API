import * as services from './services.js';

// Devuelve el alta con el ID y el estado asignados.
export const create = async (req, res) => {
	res.status(201).json(await services.create(res.locals.validated.body));
};

// Entrega la página filtrada como un arreglo.
export const list = async (req, res) => {
	res.json(await services.list(res.locals.validated.query));
};

// Consulta el detalle sin aplicar el filtro de estado del listado.
export const getById = async (req, res) => {
	res.json(await services.getById(res.locals.validated.params.supplierId));
};

// Devuelve el proveedor resultante de la edición parcial.
export const update = async (req, res) => {
	const { params, body } = res.locals.validated;
	res.json(await services.update(params.supplierId, body));
};
