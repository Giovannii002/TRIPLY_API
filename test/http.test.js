import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import app from '../src/app.js';

async function startServer(t) {
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  return `http://127.0.0.1:${server.address().port}`;
}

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
