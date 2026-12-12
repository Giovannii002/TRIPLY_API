import assert from 'node:assert/strict';
import test from 'node:test';
import * as schema from '../src/modules/suppliers/schema.js';

const base = { commercialName: '  Pen\u0303a  ', type: 'TRANSPORTE' };
const params = { supplierId: '1' };

// Valida la identidad antes de comprobar la clave compuesta en MariaDB.
test('el proveedor requiere nombre comercial y un único tipo válido', () => {
	assert.deepEqual(schema.create.parse({ body: base }).body, { ...base, commercialName: 'PEÑA' });
	for (const body of [
		{ type: base.type }, { commercialName: 'Hotel' }, { ...base, commercialName: '  ' },
		{ ...base, type: 'OTRO' }, { ...base, type: ['TRANSPORTE', 'HOSPEDAJE'] },
	]) {
		assert.equal(schema.create.safeParse({ body }).success, false);
	}
});

// Comprueba los límites tras composición, expansión en mayúsculas y caracteres suplementarios.
test('nombre comercial y contacto admiten de 1 a 150 puntos de código normalizados', () => {
	for (const key of ['commercialName', 'contactName']) {
		for (const value of ['a', 'ß'.repeat(75), '𠮷'.repeat(150), 'n\u0303'.repeat(150)]) {
			assert.ok(schema.create.safeParse({ body: { ...base, [key]: value } }).success);
		}
		for (const value of [' ', '\ud800', 'ß'.repeat(76), '𠮷'.repeat(151), 'n\u0303'.repeat(151)]) {
			assert.equal(schema.update.safeParse({ params, body: { [key]: value } }).success, false);
		}
	}
});

// Impide cambios de estado y datos que excedan el contacto único.
test('alta y edición rechazan campos ajenos y datos de contacto inválidos', () => {
	for (const fields of [
		{ isActive: true }, { isActive: false }, { id: 2 }, { rfc: 'ABC' }, { contacts: [] },
		{ contactName: ['A', 'B'] }, { phone: 1234567890 }, { phone: '123456789' },
		{ phone: '12345678901' }, { phone: '123456789a' }, { email: 'correo' },
		{ email: 'a'.repeat(139) + '@example.com' }, { commercialName: null }, { type: null },
	]) {
		const body = { ...base, ...fields };
		assert.equal(schema.create.safeParse({ body }).success, false);
		assert.equal(schema.update.safeParse({ params, body }).success, false);
	}
	assert.equal(schema.update.safeParse({ params, body: {} }).success, false);
	assert.ok(schema.update.safeParse({ params, body: { email: 'a'.repeat(138) + '@example.com' } }).success);
	for (const key of ['contactName', 'phone', 'email']) {
		assert.ok(schema.update.safeParse({ params, body: { [key]: null } }).success);
	}
});

// Evita convertir filtros inválidos en listados abiertos.
test('la consulta valida ID, estado, tipo y paginación antes de leer proveedores', () => {
	assert.deepEqual(schema.list.parse({ query: {} }).query, { isActive: true, page: 1, pageSize: 20 });
	for (const query of [
		{ id: '2147483648' }, { id: '1x' }, { type: 'OTRO' }, { commercialName: '' },
		{ type: ['HOSPEDAJE', 'TRANSPORTE'] }, { isActive: '1' }, { email: 'a@example.com' },
		{ page: '1.5' }, { pageSize: '0' },
	]) {
		assert.equal(schema.list.safeParse({ query }).success, false);
	}
});
