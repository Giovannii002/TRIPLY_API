import assert from 'node:assert/strict';
import { once } from 'node:events';
import app from '../src/app.js';
import { getDatabase } from '../src/config/db/db.client.js';

// Recorre el catálogo migrado con un proveedor inactivo preparado por la prueba SQL.
export const checkSuppliers = async () => {
	const server = app.listen(0, '127.0.0.1');
	await once(server, 'listening');
	const url = 'http://127.0.0.1:' + server.address().port + '/suppliers';
	// Comprueba el contrato público sin imprimir cuerpos ni parámetros.
	const request = async (method, path, status, body) => {
		const response = await fetch(url + path, {
			method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
		});
		if (Array.isArray(status)) assert.ok(status.includes(response.status));
		else assert.equal(response.status, status);
		const data = await response.json();
		if (response.status >= 400) assert.deepEqual(Object.keys(data), ['error']);
		return data;
	};
	// Consulta una página o un ID del catálogo.
	const get = (path = '') => request('GET', path, 200);
	// Envía un alta con el estado HTTP esperado.
	const create = (body, status = 201) => request('POST', '', status, body);
	const base = { commercialName: ' Casa Pen\u0303a ', type: 'HOSPEDAJE' };
	try {
		assert.deepEqual(await get(), []);
		const inactive = await get('?isActive=false');
		assert.equal(inactive.length, 1);
		assert.equal(inactive[0].isActive, false);
		assert.deepEqual(await get('/' + inactive[0].id), inactive[0]);
		await create({ commercialName: 'reservado', type: 'TRANSPORTE' }, 409);

		const row = await create(base);
		assert.deepEqual(row, { id: row.id, commercialName: 'CASA PEÑA', type: base.type,
			contactName: null, email: null, phone: null, isActive: true });
		const path = '/' + row.id;
		assert.deepEqual(await get(path), row);
		await create({ ...base, commercialName: 'Casa Peña' }, 409);
		await create({ ...base, isActive: false }, 400);
		const contact = { contactName: 'Ficticio', phone: '0987654321', email: 'contacto@example.com' };
		const full = await request('PATCH', path, 200, contact);
		assert.deepEqual(full, { ...row, ...contact, contactName: 'FICTICIO' });
		assert.deepEqual(await request('PATCH', path, 200, { email: null }), { ...full, email: null });
		const moved = await request('PATCH', path, 200, { type: 'TRANSPORTE' });
		assert.deepEqual(moved, { ...full, email: null, type: 'TRANSPORTE' });
		const restored = await request('PATCH', path, 200, { type: base.type, phone: null, contactName: null });
		assert.deepEqual(restored, row);
		const other = await create({ ...base, type: 'TRANSPORTE' });
		assert.notEqual(other.id, row.id);
		await request('PATCH', path, 409, { type: other.type, ...contact });
		await request('PATCH', path, 400, { isActive: false, commercialName: 'Cambio' });
		await request('DELETE', path, 404);
		assert.deepEqual(await get(path), row);
		assert.deepEqual(await get('?commercialName=Casa%20Pen%CC%83a'), [other, row]);
		assert.deepEqual(await get('?commercialName=CASA%20PENA'), []);
		assert.deepEqual(await get('?commercialName=CASA'), []);
		assert.deepEqual(await get('?type=HOSPEDAJE&commercialName=CASA%20PEÑA&id=' + row.id), [row]);
		assert.deepEqual(await get('?type=TRANSPORTE&id=' + row.id), []);
		await request('GET', '/2147483647', 404);
		await request('PATCH', '/2147483647', 404, contact);
		await request('GET', '?page=0', 400);
		await request('GET', '?pageSize=101', 400);

		const responses = await Promise.all([
			create({ ...base, commercialName: 'Pérez' }, [201, 409]),
			create({ ...base, commercialName: 'PEREZ' }, [201, 409]),
		]);
		assert.ok(responses[0].id || responses[1].id);
		assert.match(responses[0].error ?? responses[1].error, /nombre comercial y tipo/);
		assert.equal((await get('?commercialName=PEREZ')).length, 1);

		const ordered = [other];
		for (let i = 20; i > 0; i--) {
			ordered.splice(1, 0, await create({ type: 'TRANSPORTE', commercialName: 'Ruta ' + String(i).padStart(2, '0') }));
		}
		assert.deepEqual(await get('?type=TRANSPORTE'), ordered.slice(0, 20));
		assert.deepEqual(await get('?type=TRANSPORTE&page=2'), ordered.slice(20));
		assert.deepEqual(await get('?type=TRANSPORTE&pageSize=100'), ordered);
	} finally {
		server.close();
		await getDatabase().$disconnect();
	}
};
