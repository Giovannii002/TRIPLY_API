import assert from 'node:assert/strict';
import test from 'node:test';
import * as schema from '../src/modules/people/schema.js';

const person = {
	firstName: '  María José  ', paternalLastName: 'Pérez', maternalLastName: 'Muñoz',
	sex: 'MUJER', congregationId: 1,
};

// Comprueba las dos opciones de sexo y las omisiones independientes en el alta.
test('el alta normaliza nombres y exige los campos de identidad y afiliación', () => {
	const { body } = schema.create.parse({ body: person });
	assert.deepEqual(body, { ...person, firstName: 'MARÍA JOSÉ', paternalLastName: 'PÉREZ', maternalLastName: 'MUÑOZ' });
	for (const key of Object.keys(person)) {
		assert.equal(schema.create.safeParse({ body: { ...person, [key]: undefined } }).success, false);
	}
	for (const fields of [{ sex: 'HOMBRE' }, { phone: '0123456789' }, { birthDate: '2000-02-29' }]) {
		assert.ok(schema.create.safeParse({ body: { ...person, ...fields } }).success);
	}
});

// Verifica los límites después de expandir mayúsculas y contar caracteres suplementarios.
test('cada componente del nombre admite de 1 a 100 puntos de código', () => {
	for (const field of ['firstName', 'paternalLastName', 'maternalLastName']) {
		const decomposed = 'n\u0303'.repeat(100);
		const { body } = schema.create.parse({ body: { ...person, [field]: decomposed } });
		assert.equal(body[field], 'Ñ'.repeat(100));
		assert.equal(schema.create.safeParse({ body: { ...person, [field]: decomposed + 'a' } }).success, false);
		for (const value of ['A', '🌎'.repeat(100), 'ß'.repeat(50)]) {
			assert.ok(schema.create.safeParse({ body: { ...person, [field]: value } }).success);
		}
		for (const value of [' ', null, 1, '\ud800', '🌎'.repeat(101), 'ß'.repeat(51)]) {
			assert.equal(schema.create.safeParse({ body: { ...person, [field]: value } }).success, false);
		}
	}
});

// Descarta fechas imposibles, teléfonos ambiguos y escrituras sobre campos del sistema.
test('los datos inválidos se rechazan antes de consultar la base', () => {
	for (const entry of [
		{ sex: 'M' }, { isActive: true }, { id: 4 }, { congregationId: 0 }, { congregationId: '1' },
		{ birthDate: '2025-02-29' }, { birthDate: '31/12/2000' }, { birthDate: '9999-12-31' },
		{ phone: 1234567890 }, { phone: '012345678' }, { phone: '01234567890' }, { phone: '12345-6789' },
	]) {
		assert.equal(schema.create.safeParse({ body: { ...person, ...entry } }).success, false);
	}
	const params = { personId: '1' };
	for (const body of [{}, { confirmHomonym: true }, { phone: 1 }, { isActive: 'false' }, { id: 2 }]) {
		assert.equal(schema.update.safeParse({ params, body }).success, false);
	}
	assert.ok(schema.update.safeParse({ params, body: { isActive: false } }).success);
});

// Impide que una consulta inválida se convierta en una búsqueda sin restricciones.
test('filtros y paginación aceptan solo valores válidos', () => {
	for (const query of [
		{ id: '1x' }, { congregationId: '0' }, { lastName: '' }, { page: '1.1' },
		{ pageSize: '101' }, { isActive: '0' }, { unknown: 'x' }, { id: ['1', '2'] },
	]) {
		assert.equal(schema.list.safeParse({ query }).success, false);
	}
	assert.deepEqual(schema.list.parse({ query: {} }).query, { isActive: true, page: 1, pageSize: 20 });
});
