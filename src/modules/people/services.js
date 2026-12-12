import * as model from './model.js';
import { peopleFailures } from '../../config/errors/errors.config.js';

// Verifica la afiliación y la identidad en la misma operación que guarda los datos.
const save = (id, { confirmHomonym, ...changes }) => {
	// Vuelve a evaluar las reglas con los valores vigentes si hay concurrencia.
	return model.write(async transaction => {
		const current = id ? await model.findById(id, transaction) : null;
		const person = { ...current, ...changes };
		if (changes.congregationId !== undefined || changes.isActive === true) {
			const target = await model.findCongregation(transaction, person.congregationId);
			if (!target) throw peopleFailures.missingCongregation();
			if (!target.isActive) throw peopleFailures.inactiveCongregation();
		}

		const nameChanged = !current || person.firstName !== current.firstName
			|| person.paternalLastName !== current.paternalLastName
			|| person.maternalLastName !== current.maternalLastName;
		if (nameChanged && !confirmHomonym && await model.findHomonym(transaction, person, id)) {
			throw peopleFailures.homonym();
		}
		return model.save(transaction, id, changes);
	});
};

// Registra una persona activa en la congregación elegida.
export const create = data => save(null, data);

// Edita la identidad existente sin crear otra fila.
export const update = (id, changes) => save(id, changes);

// Incluye a las personas inactivas en la consulta individual.
export const getById = id => model.findById(id);

// Aplica al listado los filtros y la página validados.
export const list = query => model.search(query);
