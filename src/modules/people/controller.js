import * as services from './services.js';

// Expone la fecha de calendario sin la hora interna del cliente de persistencia.
const serialize = person => ({
	...person,
	birthDate: person.birthDate?.toISOString().slice(0, 10) ?? null,
});

// Devuelve la persona creada con su identificador.
export const create = async (req, res) => {
	const person = await services.create(res.locals.validated.body);
	res.status(201).json(serialize(person));
};

// Devuelve la página solicitada en el orden del catálogo.
export const list = async (req, res) => {
	const people = await services.list(res.locals.validated.query);
	res.json(people.map(serialize));
};

// Permite consultar una persona aunque se encuentre inactiva.
export const getById = async (req, res) => {
	const { personId } = res.locals.validated.params;
	res.json(serialize(await services.getById(personId)));
};

// Devuelve el registro resultante de la edición parcial.
export const update = async (req, res) => {
	const { params, body } = res.locals.validated;
	res.json(serialize(await services.update(params.personId, body)));
};
