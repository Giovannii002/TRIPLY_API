import assert from 'node:assert/strict';
import { once } from 'node:events';
import app from '../src/app.js';
import { getDatabase } from '../src/config/db/db.client.js';

// Verifica las relaciones y los contratos HTTP en la instancia temporal migrada.
export const checkPeople = async () => {
	const server = app.listen(0, '127.0.0.1');
	await once(server, 'listening');
	const origin = 'http://127.0.0.1:' + server.address().port;

	// Comprueba el código y el formato de cada respuesta, incluidos los errores.
	const request = async (method, path, body, expected = 200) => {
		const response = await fetch(origin + path, {
			method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
		});
		const result = await response.json();
		const allowed = Array.isArray(expected) ? expected : [expected];
		assert.ok(allowed.includes(response.status), [method, path, response.status, JSON.stringify(result)].join(' '));
		if (response.status >= 400) assert.deepEqual(Object.keys(result), ['error']);
		return result;
	};
	// Crea congregaciones independientes del catálogo de la 003.
	const group = name => request('POST', '/congregations', { name }, 201);
	// Activa o desactiva una congregación completa.
	const toggle = (id, isActive, status) => request('PATCH', '/congregations/' + id, { isActive }, status);
	// Lee una página aplicando los filtros indicados.
	const list = (query = '') => request('GET', '/people' + query);
	// Consulta una persona incluso después de una baja.
	const detail = id => request('GET', '/people/' + id);
	// Aplica una edición parcial al registro indicado.
	const edit = (id, body, status) => request('PATCH', '/people/' + id, body, status);
	try {
		const a = await group('Principal');
		const b = await group('Secundaria');
		const base = { firstName: 'Ana', paternalLastName: 'Pérez', maternalLastName: 'López', sex: 'MUJER', congregationId: a.id };
		// Genera cada alta a partir de una identidad ficticia.
		const create = (changes = {}, status = 201) => request('POST', '/people', { ...base, ...changes }, status);
		assert.deepEqual(await list(), []);
		const ana = await create({ phone: '0123456789', birthDate: '2000-02-29' });
		assert.deepEqual(ana, { ...base, id: ana.id, firstName: 'ANA', paternalLastName: 'PÉREZ', maternalLastName: 'LÓPEZ',
			phone: '0123456789', birthDate: '2000-02-29', isActive: true });
		assert.deepEqual(await detail(ana.id), ana);
		const renamed = await edit(ana.id, { firstName: '  María José ' });
		assert.deepEqual(renamed, { ...ana, firstName: 'MARÍA JOSÉ' });
		assert.deepEqual(await edit(ana.id, { firstName: 'ana' }), ana);
		const warning = await create({ paternalLastName: 'PEREZ', congregationId: b.id }, 409);
		assert.match(warning.error, /nombre completo/);
		assert.deepEqual(await list(), [ana]);
		const other = await create({ congregationId: b.id, confirmHomonym: true });
		assert.notEqual(other.id, ana.id);
		assert.equal(other.phone, null);
		assert.equal(other.birthDate, null);
		const second = await create({ paternalLastName: 'López', maternalLastName: 'Pérez' });
		const both = await create({ maternalLastName: 'Pérez' });
		const filter = '?firstName=ana&lastName=PEREZ&congregationId=' + a.id;
		assert.deepEqual(await list(filter), [second, ana, both]);
		assert.deepEqual(await list(filter + '&id=' + other.id), []);
		assert.deepEqual(await list('?id=' + ana.id), [ana]);
		await edit(second.id, { isActive: false });
		await edit(both.id, { paternalLastName: 'LOPEZ' }, 409);
		assert.deepEqual(await detail(both.id), both);
		const confirmed = await edit(both.id, { paternalLastName: 'LOPEZ', confirmHomonym: true });
		assert.equal(confirmed.id, both.id);
		assert.equal(confirmed.paternalLastName, 'LOPEZ');
		await edit(both.id, { phone: '0000000000' });
		const moved = await edit(both.id, { congregationId: b.id });
		assert.equal(moved.id, both.id);
		assert.equal(moved.congregationId, b.id);
		await create({ congregationId: 2147483647 }, 404);
		await edit(ana.id, { congregationId: 2147483647 }, 404);
		await edit(ana.id, { firstName: ' ' }, 400);
		assert.deepEqual(await detail(ana.id), ana);
		await request('GET', '/people/2147483647', undefined, 404);
		await edit(2147483647, { isActive: false }, 404);

		await toggle(a.id, false);
		await toggle(a.id, false);
		assert.deepEqual(await list('?isActive=false'), [{ ...second, isActive: false }, { ...ana, isActive: false }]);
		assert.deepEqual(await detail(both.id), moved);
		await create({ firstName: 'Otra' }, 409);
		await edit(other.id, { congregationId: a.id }, 409);
		await edit(ana.id, { isActive: true }, 409);
		await toggle(a.id, true);
		assert.equal((await detail(ana.id)).isActive, false);
		assert.deepEqual(await edit(ana.id, { isActive: true }), ana);
		assert.equal((await detail(second.id)).isActive, false);
		const rollback = await group('Reversión');
		const protectedRow = await create({ firstName: 'Revertir', congregationId: rollback.id });
		assert.deepEqual(await toggle(rollback.id, false, 500), { error: 'Error interno del servidor' });
		assert.deepEqual(await request('GET', '/congregations/' + rollback.id), rollback);
		assert.deepEqual(await detail(protectedRow.id), protectedRow);

		const pageGroup = await group('Paginación');
		const pageQuery = '?congregationId=' + pageGroup.id;
		const entries = [];
		for (let i = 0; i < 21; i++) {
			entries.push(await create({ firstName: 'Ana María', congregationId: pageGroup.id, confirmHomonym: i > 0 }));
		}
		assert.deepEqual(await list(pageQuery), entries.slice(0, 20));
		assert.deepEqual(await list(pageQuery + '&page=2'), entries.slice(20));
		assert.deepEqual(await list(pageQuery + '&pageSize=100'), entries);
		assert.deepEqual(await list(pageQuery + '&firstName=ANA'), []);
		await request('GET', '/people?pageSize=101', undefined, 400);
		await request('GET', '/people?page=0', undefined, 400);

		const decomposed = 'Pen\u0303a';
		const enye = await create({ paternalLastName: decomposed });
		assert.equal(enye.paternalLastName, 'PEÑA');
		assert.deepEqual(await list('?lastName=PEÑA'), [enye]);
		assert.deepEqual(await list('?lastName=PENA'), []);
		await create({ paternalLastName: 'Peña' }, 409);
		const plain = await create({ paternalLastName: 'Pena' });
		await edit(plain.id, { paternalLastName: decomposed }, 409);
		const edited = await edit(plain.id, { maternalLastName: decomposed });
		assert.equal(edited.maternalLastName, 'PEÑA');
		assert.deepEqual(await list('?lastName=' + decomposed), [edited, enye]);

		const first = await create({ firstName: '𠮷' });
		assert.deepEqual(await list('?firstName=𠮶'), []);
		const distinct = await create({ firstName: '𠮶' });
		assert.deepEqual(await list('?firstName=𠮶&pageSize=1'), [distinct]);
		assert.deepEqual(await list('?firstName=𠮶&pageSize=1&page=2'), []);
		await edit(first.id, { firstName: '𠮶' }, 409);
		await create({ firstName: '𠮷' }, 409);

		const results = await Promise.all([
			create({ firstName: 'Paralelo', maternalLastName: decomposed }, [201, 409]),
			create({ firstName: 'PARALELO', maternalLastName: 'PEÑA' }, [201, 409]),
		]);
		assert.ok(results[0].id || results[1].id);
		assert.equal((await list('?firstName=PARALELO')).length, 1);
		assert.match((results[0].error ?? results[1].error), /nombre completo/);
		// Un alta que gana la carrera debe quedar incluida en la baja.
		for (const withMove of [false, true]) {
			const race = await group(withMove ? 'Con traslado' : 'Solo alta');
			const operations = [
				toggle(race.id, false),
				create({ firstName: 'Alta ' + race.id, congregationId: race.id }, [201, 409]),
			];
			if (withMove) operations.push(edit(moved.id, { congregationId: race.id }, [200, 409]));
			const [closed, created] = await Promise.all(operations);
			assert.equal(closed.isActive, false);
			if (created.id) assert.equal((await detail(created.id)).isActive, false);
			assert.deepEqual(await list('?congregationId=' + race.id), []);
		}
	} finally {
		server.close();
		await getDatabase().$disconnect();
	}
};
