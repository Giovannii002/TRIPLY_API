import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import express from 'express';
import app from '../src/app.js';
import { handleErrors } from '../src/middleware/errors.middleware.js';
import { congregationErrors } from '../src/config/errors/errors.config.js';

// Expone la aplicación en un puerto local libre.
const startServer = async (t, application = app) => {
	const server = application.listen(0, '127.0.0.1');
	// Libera el puerto al terminar la prueba.
	t.after(() => server.close());
	await once(server, 'listening');
	return `http://127.0.0.1:${server.address().port}`;
};

// Comprueba los contratos públicos y las rutas inexistentes.
test('las rutas públicas funcionan sin conectar a MariaDB', async (t) => {
	const origin = await startServer(t);
	for (const [path, status, body] of [
		['/', 200, { message: 'Bienvenido a TRIPLY API' }],
		['/health', 200, { status: 'ok' }],
		['/unknown-route', 404, { error: 'Ruta no encontrada' }],
	]) {
		const response = await fetch(origin + path);
		assert.equal(response.status, status);
		assert.match(response.headers.get('content-type'), /^application\/json/);
		assert.deepEqual(await response.json(), body);
	}
});

// Verifica que los errores de sintaxis no reflejen el cuerpo recibido.
test('un JSON mal formado devuelve 400 sin repetir el cuerpo ni el diagnóstico', async (t) => {
	const origin = await startServer(t);
	const response = await fetch(origin + '/health', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: '{"note":demoText}',
	});

	assert.equal(response.status, 400);
	assert.match(response.headers.get('content-type'), /^application\/json/);
	assert.deepEqual(await response.json(), { error: 'JSON inválido' });
});

// Comprueba el rechazo seguro de codificaciones incompatibles.
test('una codificación no admitida conserva el 415 sin exponer el diagnóstico', async (t) => {
	const origin = await startServer(t);
	const response = await fetch(origin + '/health', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json; charset=unsupported' },
		body: '{}',
	});

	assert.equal(response.status, 415);
	assert.deepEqual(await response.json(), { error: 'Solicitud inválida' });
});

// Comprueba el aislamiento de los mensajes y el tratamiento común de fallos.
test('cada módulo personaliza sus errores sin exponer diagnósticos internos', async t => {
	const application = express();
	const otherErrors = new Map([['P2025', { status: 404, message: 'Registro ausente' }]]);
	// Simula el rechazo de una consulta en cada módulo.
	const fail = async req => {
		throw Object.assign(new Error('dato privado'), { code: req.params.code });
	};
	application.get('/catalog/:code', fail, handleErrors(congregationErrors));
	application.get('/other/:code', fail, handleErrors(otherErrors));
	// Captura el diagnóstico del fallo inesperado sin escribirlo en la consola.
	const log = t.mock.method(console, 'error', () => {});
	const origin = await startServer(t, application);
	for (const [path, status, error] of [
		['/catalog/P2025', 404, 'Congregación no encontrada'],
		['/other/P2025', 404, 'Registro ausente'],
		['/other/P1001', 503, 'Base de datos no disponible'],
		['/other/P2002', 500, 'Error interno del servidor'],
	]) {
		const response = await fetch(origin + path);
		assert.equal(response.status, status);
		assert.deepEqual(await response.json(), { error });
	}
	assert.equal(log.mock.callCount(), 1);
	assert.doesNotMatch(JSON.stringify(log.mock.calls[0].arguments), /dato privado/);
});
