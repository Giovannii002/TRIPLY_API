import assert from 'node:assert/strict';
import { once } from 'node:events';
import app from '../src/app.js';
import { getDatabase } from '../src/config/db/db.client.js';

// Ejercita el ciclo del catálogo sobre la base temporal migrada.
export const checkCongregations = async () => {
	const server = app.listen(0, '127.0.0.1');
	await once(server, 'listening');
	const base = `http://127.0.0.1:${server.address().port}/congregations`;

	// Envía la petición y comprueba el estado esperado cuando se indica.
	const request = async (method, path, body, status) => {
		const response = await fetch(base + path, {
			method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
		});
		const json = await response.json();
		if (status === undefined) return response.status;
		assert.equal(response.status, status, JSON.stringify(json));
		return json;
	};
	// Consulta las congregaciones visibles.
	const list = () => request('GET', '', undefined, 200);
	// Registra un nombre y recupera la fila creada.
	const create = name => request('POST', '', { name }, 201);
	try {
		assert.equal((await fetch(`http://127.0.0.1:${server.address().port}/people`)).status, 404);
		assert.equal((await fetch(`http://127.0.0.1:${server.address().port}/suppliers`)).status, 404);
		assert.deepEqual(await list(), []);
		const row = await create('  Centro  ');
		assert.ok(Number.isInteger(row.id) && row.id > 0);
		assert.deepEqual(row, { id: row.id, name: 'Centro', isActive: true });
		const path = '/' + row.id;
		// Modifica la congregación inicial sin cambiar su identidad.
		const patch = data => request('PATCH', path, data, 200);
		assert.deepEqual(await request('GET', path, undefined, 200), row);
		const inactive = await patch({ isActive: false });
		assert.deepEqual(inactive, { ...row, isActive: false });
		assert.deepEqual(await list(), []);
		assert.deepEqual(await request('GET', path, undefined, 200), inactive);
		assert.deepEqual(await request('POST', '', { name: 'centro' }, 409), {
			error: 'Ya existe una congregación con ese nombre',
		});
		const north = await create('Norte');
		assert.deepEqual(await list(), [north]);
		await request('PATCH', path, { name: 'NORTE' }, 409);
		assert.deepEqual(await patch({ isActive: true }), row);
		const renamed = await patch({ name: ' Sur ' });
		assert.deepEqual(renamed, { ...row, name: 'Sur' });
		const first = await create('A');
		assert.deepEqual(await list(), [first, north, renamed]);

		for (const data of [{}, { name: ' ' }, { isActive: 'false' }, { name: 'A', id: 2 }]) {
			await request('PATCH', path, data, 400);
		}
		await request('POST', '', { name: 'x'.repeat(151) }, 400);
		await request('POST', '', { name: 'Otro', isActive: true }, 400);
		await request('GET', '?isActive=false', undefined, 400);
		assert.deepEqual(await request('GET', '/1x', undefined, 400), { error: 'Solicitud inválida' });
		assert.deepEqual(await request('GET', '/2147483647', undefined, 404), {
			error: 'Congregación no encontrada',
		});
		await request('PATCH', '/2147483647', { name: 'Otro' }, 404);
		assert.deepEqual(await list(), [first, north, renamed]);

		// Lanza solicitudes equivalentes en paralelo para verificar la unicidad.
		const statuses = await Promise.all(['Belén', 'BELEN'].map(name => request('POST', '', { name })));
		assert.deepEqual(statuses.sort(), [201, 409]);
		await create('Pena');
		await create('Peña');
		await create('🌎'.repeat(150));
		assert.equal((await list()).length, 7);
	} finally {
		server.close();
		await getDatabase().$disconnect();
	}
};
