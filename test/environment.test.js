import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test from 'node:test';

// Prepara archivos de entorno aislados por prueba.
const workspace = (t, files) => {
	const cwd = mkdtempSync(join(tmpdir(), 'triply-env-'));
	// Retira los archivos temporales al finalizar.
	t.after(() => rmSync(cwd, { recursive: true, force: true }));
	for (const [name, content] of Object.entries(files)) writeFileSync(join(cwd, name), content);
	return cwd;
};

// Carga la API y la CLI en un proceso con variables controladas.
const readConfig = (cwd, env) => {
	const script = `
		import * as settings from '${new URL('../src/config/env/env.client.js', import.meta.url)}';
		import prisma from '${new URL('../prisma.config.js', import.meta.url)}';
		console.log(JSON.stringify({ ...settings, cli: prisma.datasource.url }));
	`;
	const result = spawnSync(process.execPath, ['--input-type=module', '-e', script], {
		cwd, env, encoding: 'utf8',
	});
	assert.equal(result.status, 0, result.stderr);
	return JSON.parse(result.stdout);
};

const files = {
	'.env': 'PORT=3003\nDATABASE_URL=shared\nSECRET=private',
	'.env.development': 'PORT=3001\nDATABASE_URL=dev',
	'.env.production': 'PORT=3002\nDATABASE_URL=prod',
};

for (const [nodeEnv, port, url] of [['development', 3001, 'dev'], ['production', 3002, 'prod']]) {
	// Verifica que la API y Prisma eligen la misma fuente de conexión.
	test(`una sola configuración para API y CLI en ${nodeEnv}`, (t) => {
		const cwd = workspace(t, files);
		assert.deepEqual(readConfig(cwd, { NODE_ENV: nodeEnv }), {
			config: { env: { nodeEnv, port }, db: { url } }, cli: url,
		});
		assert.deepEqual(readConfig(cwd, { NODE_ENV: nodeEnv, PORT: '4000', DATABASE_URL: 'external' }), {
			config: { env: { nodeEnv, port: 4000 }, db: { url: 'external' } }, cli: 'external',
		});
	});
}

// Comprueba que el respaldo común excluye las credenciales.
test('desarrollo por defecto, sin URL compartida ni del otro entorno', (t) => {
	const cwd = workspace(t, { '.env': files['.env'], '.env.production': files['.env.production'] });
	assert.deepEqual(readConfig(cwd, {}), {
		config: { env: { nodeEnv: 'development', port: 3003 }, db: {} },
	});
	assert.equal(readConfig(workspace(t, {}), {}).config.env.port, 3000);
});

// Verifica la inicialización diferida y la reutilización de Prisma.
test('el cliente se inicializa bajo demanda y se reutiliza por proceso', (t) => {
	const script = `
		import assert from 'node:assert/strict';
		import { getDatabase, poolConfig } from '${new URL('../src/config/db/db.client.js', import.meta.url)}';
		assert.equal(poolConfig, process.env.DATABASE_URL);
		if (poolConfig) {
			const client = getDatabase();
			assert.ok(client === getDatabase());
			await client.$disconnect();
		} else {
			assert.throws(getDatabase, /Falta DATABASE_URL/);
		}
	`;
	const cwd = workspace(t, {});
	for (const env of [{}, { DATABASE_URL: 'mysql://localhost/triply_test' }]) {
		const result = spawnSync(process.execPath, ['--input-type=module', '-e', script], {
			cwd, env, encoding: 'utf8',
		});
		assert.equal(result.status, 0, result.stderr);
	}
});

// Comprueba que los fallos del diagnóstico no filtran credenciales.
test('db:check rechaza URL ausente, vacía o inválida sin revelar credenciales', (t) => {
	const cwd = workspace(t, { '.env': files['.env'], '.env.development': files['.env.development'] });
	for (const [env, message] of [
		[{ NODE_ENV: 'production' }, /Falta DATABASE_URL/],
		[{ DATABASE_URL: '' }, /Falta DATABASE_URL/],
		[{ DATABASE_URL: 'invalid-private' }, /No se pudo consultar/],
		[{ DATABASE_URL: 'mysql://user:private@localhost/' }, /No se pudo consultar/],
	]) {
		const result = spawnSync(process.execPath, [resolve('src/config/db/db.check.js')], {
			cwd, env, encoding: 'utf8', timeout: 15000,
		});
		assert.equal(result.status, 1);
		assert.doesNotMatch(result.stdout + result.stderr, /private|mysql:\/\//);
		assert.match(result.stderr, message);
	}
});
