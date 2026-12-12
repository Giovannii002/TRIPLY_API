import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import * as schema from '../src/modules/congregations/schema.js';
import { validateSchema } from '../src/middleware/validateSchema.middleware.js';

const params = { congregationId: '1' };

// Comprueba la normalización y los límites con caracteres de varios bytes.
test('el nombre conserva espacios interiores y admite hasta 150 puntos de código', () => {
	for (const name of ['A', 'San  José', '🌎'.repeat(150)]) {
		assert.deepEqual(schema.create.parse({ body: { name: ' ' + name + ' ' } }), { body: { name } });
	}
	for (const name of ['', '  ', null, 0, [], '\ud800', '🌎'.repeat(151)]) {
		assert.equal(schema.create.safeParse({ body: { name } }).success, false);
	}
});

// Contrasta los campos permitidos al crear y editar.
test('solo se admiten campos editables y valores booleanos para el estado', () => {
	for (const body of [undefined, null, [], {}, { id: 1 }, { name: 'A', contactId: 1 }, { isActive: 1 }]) {
		assert.equal(schema.create.safeParse({ body }).success, false);
		assert.equal(schema.update.safeParse({ params, body }).success, false);
	}
	const body = { name: 'Norte', isActive: false };
	assert.equal(schema.create.safeParse({ body }).success, false);
	assert.deepEqual(schema.update.parse({ params, body }).body, body);
});

// Impide que la conversión numérica acepte formatos ajenos al ID decimal.
test('los identificadores deben ser enteros decimales positivos dentro de INT', () => {
	for (const congregationId of ['0', '-1', '+2', '1.0', '1e2', '1a', '2147483648']) {
		assert.equal(schema.getById.safeParse({ params: { congregationId } }).success, false);
	}
	const result = schema.getById.parse({ params: { congregationId: '2147483647' } });
	assert.equal(result.params.congregationId, 2147483647);
});

// Verifica que la ruta de colección no acepte filtros.
test('el listado admite exclusivamente la consulta vacía', () => {
	assert.ok(schema.list.safeParse({ query: {} }).success);
	assert.equal(schema.list.safeParse({ query: { isActive: 'false' } }).success, false);
});

// Asegura que solo se entrega al controlador la salida transformada por Zod.
test('el middleware continúa una vez y conserva los valores originales de la petición', t => {
	const next = t.mock.fn();
	const req = { params, body: { name: '  Centro ' } };
	const res = { locals: {} };
	validateSchema(schema.update)(req, res, next);
	assert.equal(next.mock.callCount(), 1);
	assert.deepEqual(res.locals.validated, { params: { congregationId: 1 }, body: { name: 'Centro' } });
	assert.equal(req.params.congregationId, '1');
	assert.equal(req.body.name, '  Centro ');
});

// Evita entregar datos inválidos o repetirlos en el mensaje de error.
test('el middleware corta el flujo con 400 sin invocar next', t => {
	const next = t.mock.fn();
	const res = { locals: {}, json: t.mock.fn() };
	// Simula el encadenamiento de status y json de Express.
	res.status = t.mock.fn(() => res);
	validateSchema(schema.create)({ body: { secret: 'private' } }, res, next);
	assert.equal(next.mock.callCount(), 0);
	assert.deepEqual(res.status.mock.calls[0].arguments, [400]);
	assert.deepEqual(res.json.mock.calls[0].arguments, [{ error: 'Solicitud inválida' }]);
	assert.equal(res.locals.validated, undefined);
});

// Aísla la aplicación para comprobar el orden de validación sin una base disponible.
test('fallos de conexión aislados y validación previa a consultar MariaDB', t => {
	const cwd = mkdtempSync(join(tmpdir(), 'triply-catalog-'));
	// Elimina el directorio temporal al terminar la prueba.
	t.after(() => rmSync(cwd, { recursive: true, force: true }));
	const script = `
		import assert from 'node:assert/strict';
		import { once } from 'node:events';
		import app from '${new URL('../src/app.js', import.meta.url)}';
		import { getDatabase, poolConfig } from '${new URL('../src/config/db/db.client.js', import.meta.url)}';
		const server = app.listen(0, '127.0.0.1');
		await once(server, 'listening');
		const origin = 'http://127.0.0.1:' + server.address().port;
		try {
			for (const [method, path, body] of [
				['POST', '/people', { firstName: 'Ana' }],
				['POST', '/suppliers', { commercialName: 'Solo nombre' }],
				['PATCH', '/suppliers/1', { isActive: false }],
				['PATCH', '/people/1', { confirmHomonym: true }],
				['POST', '/congregations', { name: ' ', isActive: true }],
				['PATCH', '/congregations/1', {}],
				['PATCH', '/congregations/1x', { isActive: false }],
			]) {
				const response = await fetch(origin + path, {
					method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
				});
				assert.equal(response.status, 400);
				assert.deepEqual(await response.json(), { error: 'Solicitud inválida' });
			}
			for (const [path, status] of [['/health', 200], ['/people/0', 400], ['/people?page=0', 400],
				['/suppliers', 503], ['/suppliers/0', 400], ['/people', 503], ['/congregations?isActive=false', 400],
				['/congregations/0', 400], ['/congregations', 503]]) {
				const response = await fetch(origin + path);
				assert.equal(response.status, status);
				if (status === 503) assert.deepEqual(await response.json(), { error: 'Base de datos no disponible' });
			}
		} finally {
			server.close();
			if (poolConfig) await getDatabase().$disconnect();
		}
	`;
	const url = 'mysql://dummy:private@127.0.0.1:1/catalog?connectTimeout=250&acquireTimeout=600';
	for (const env of [{}, { DATABASE_URL: url }]) {
		const result = spawnSync(process.execPath, ['--input-type=module', '-e', script], {
			cwd, env, encoding: 'utf8', timeout: 15000,
		});
		assert.ifError(result.error);
		assert.doesNotMatch(result.stdout + result.stderr, /private|mysql:\/\//);
		assert.equal(result.status, 0, result.stderr);
	}
});
