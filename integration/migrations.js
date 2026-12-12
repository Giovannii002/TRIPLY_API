import assert from 'node:assert/strict';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';

const bin = process.env.MARIADB_BIN ?? 'C:/Program Files/MariaDB 12.3/bin';
const cli = resolve('node_modules/prisma/build/index.js');
const first = '001_create_probe';
const second = '002_add_active';

// Comprueba migraciones, diagnóstico y catálogo en una instancia desechable.
test('MariaDB 12.3.4 · instalación, actualización, repetición y errores', async (t) => {
	const cwd = mkdtempSync(resolve('node_modules/triply-migrations-'));
	const data = mkdtempSync(join(tmpdir(), 'triply-mariadb-'));
	const password = randomUUID();
	const env = { ...process.env };
	delete env.DATABASE_URL;
	// El proceso hijo debe iniciar su propio ejecutor de pruebas HTTP.
	delete env.NODE_TEST_CONTEXT;
	const options = { cwd, env, windowsHide: true, encoding: 'utf8', timeout: 30000 };
	const listener = createServer().listen(0, '127.0.0.1');
	await once(listener, 'listening');
	const { port } = listener.address();
	listener.close();
	await once(listener, 'close');

	// Consulta el servidor temporal sin pasar la contraseña como argumento.
	const sql = (statement) => {
		return execFileSync(join(bin, 'mariadb.exe'), [
			'--no-defaults', '--skip-ssl', '--host=127.0.0.1', `--port=${port}`,
			'--user=root', '--batch', '--skip-column-names', '--execute', statement,
		], { ...options, env: { ...env, MYSQL_PWD: password }, stdio: 'pipe' }).trim();
	};

	let server;
	// Detiene MariaDB y limpia los archivos incluso si falla una prueba.
	t.after(async () => {
		try {
			if (server?.pid && server.exitCode === null) {
				const stopped = once(server, 'exit');
				try {
					sql('SHUTDOWN');
				} finally {
					// Finaliza el servidor si no responde al apagado normal.
					const timer = setTimeout(() => server.kill(), 5000);
					await stopped;
					clearTimeout(timer);
				}
			}
		} finally {
			for (const dir of [cwd, data]) rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
		}
	});

	const init = spawnSync(join(bin, 'mariadb-install-db.exe'), [
		`--datadir=${data}`, `--password=${password}`, `--port=${port}`, '--silent',
	], options);
	assert.equal(init.status, 0, 'Comprueba MARIADB_BIN y los permisos de la carpeta temporal');
	server = spawn(join(bin, 'mariadbd.exe'), [
		'--no-defaults', `--datadir=${data}`, '--bind-address=127.0.0.1', `--port=${port}`,
		'--innodb-buffer-pool-size=32M',
	], { windowsHide: true, stdio: 'ignore' });
	await once(server, 'spawn');
	for (let i = 0; i < 50; i++) {
		assert.equal(server.exitCode, null, 'MariaDB terminó durante el inicio');
		try {
			sql('SELECT 1');
			break;
		} catch (error) {
			if (i === 49) throw error;
			await delay(200);
		}
	}
	assert.match(sql('SELECT VERSION()'), /^12\.3\.4-MariaDB/);
	for (const name of ['fresh_install', 'upgrade_test']) {
		sql(`CREATE DATABASE ${name} CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci`);
	}

	// Ejecutar la configuración real sin leer los archivos .env del proyecto.
	const project = join(cwd, 'project');
	for (const file of ['prisma.config.js', 'src/config/env/env.client.js', 'prisma/schema.prisma']) {
		cpSync(file, join(cwd, file));
		cpSync(file, join(project, file));
	}
	const migrations = join(cwd, 'prisma/migrations');
	// Construye la conexión de cada base de prueba.
	const url = (db) => `mysql://root:${password}@127.0.0.1:${port}/${db}`;
	// Aplica el historial seleccionado y comprueba los fallos previstos.
	const deploy = (databaseUrl, expectedError, directory = cwd) => {
		const result = spawnSync(process.execPath, [cli, 'migrate', 'deploy'], {
			...options, cwd: directory, env: { ...env, DATABASE_URL: databaseUrl },
		});
		assert.ifError(result.error);
		const output = result.stdout + result.stderr;
		assert.ok(!output.includes(password), 'Prisma expuso la contraseña');
		if (expectedError) {
			assert.notEqual(result.status, 0);
			assert.match(output, expectedError);
		} else {
			assert.equal(result.status, 0, output);
		}
	};
	writeFileSync(join(cwd, '.env'), `DATABASE_URL=${url('fresh_install')}`);
	deploy(undefined, /datasource.url|DATABASE_URL|datasource.*url/i);
	deploy(`mysql://root:${password}@127.0.0.1:1/unreachable`, /P1001/);

	// Captura las migraciones completadas para detectar reaplicaciones.
	const history = (db) => sql(`SELECT id, migration_name, checksum, finished_at
		FROM ${db}._prisma_migrations WHERE finished_at IS NOT NULL ORDER BY migration_name`);
	// Obtiene el DDL de control para comparar instalaciones.
	const structure = (db) => sql(`SHOW CREATE TABLE ${db}.migration_probe`);

	sql('CREATE DATABASE catalog_test CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci');
	const projectMigrations = join(project, 'prisma/migrations');
	for (const entry of ['migration_lock.toml', '20261212000100_create_congregations']) {
		cpSync(join('prisma/migrations', entry), join(projectMigrations, entry), { recursive: true });
	}
	const catalogUrl = url('catalog_test');
	deploy(catalogUrl, null, project);
	sql("INSERT INTO catalog_test.congregations (name) VALUES ('Anterior')");
	const previous = history('catalog_test');
	const createPeople = '20261212000200_create_people';
	cpSync(join('prisma/migrations', createPeople), join(projectMigrations, createPeople), { recursive: true });
	deploy(catalogUrl, null, project);
	// Conserva dos identidades previas aunque la normalización iguale sus nombres.
	sql(`INSERT INTO catalog_test.people (id, first_name, paternal_last_name, maternal_last_name, sex, id_congregation, is_active)
		VALUES (1, 0x4ECC83, 0x50454ECC8341, 0x4ECC83, 'MUJER', 1, 1),
		       (2, 0xC391, 0x5045C39141, 0xC391, 'MUJER', 1, 0)`);
	const priorPeople = history('catalog_test');
	const collation = '20261212000300_people_name_collation';
	cpSync(join('prisma/migrations', collation), join(projectMigrations, collation), { recursive: true });
	deploy(catalogUrl, null, project);
	const beforeSuppliers = history('catalog_test');
	cpSync('prisma/migrations', projectMigrations, { recursive: true });
	deploy(catalogUrl, null, project);
	const suppliers = sql('SHOW CREATE TABLE catalog_test.suppliers');
	assert.match(suppliers, /PRIMARY KEY .`id`./);
	assert.match(suppliers, /UNIQUE KEY .*\(`commercial_name`,\s*`type`\)/);
	assert.match(suppliers, /COLLATE=utf8mb4_uca1400_spanish_ai_ci/);
	assert.equal(sql("SELECT GROUP_CONCAT(COLUMN_NAME ORDER BY ORDINAL_POSITION) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='catalog_test' AND TABLE_NAME='suppliers'"),
		'id,commercial_name,type,contact_name,phone,email,is_active');
	sql("INSERT INTO catalog_test.suppliers (commercial_name, type, is_active) VALUES ('RESERVADO', 'TRANSPORTE', 0)");
	assert.equal(sql(`SELECT id, HEX(first_name), HEX(paternal_last_name), HEX(maternal_last_name), id_congregation, is_active
		FROM catalog_test.people ORDER BY id`), '1\tC391\t5045C39141\tC391\t1\t1\n2\tC391\t5045C39141\tC391\t1\t0');
	assert.equal(sql(`SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='catalog_test' AND TABLE_NAME='people'
		AND COLUMN_NAME IN ('first_name','paternal_last_name','maternal_last_name')
		AND COLLATION_NAME='utf8mb4_uca1400_spanish_ai_ci'`), '3');
	sql('DELETE FROM catalog_test.people WHERE id IN (1, 2)');
	assert.equal(sql('SELECT name FROM catalog_test.congregations'), 'Anterior');
	sql("DELETE FROM catalog_test.congregations WHERE name = 'Anterior'");
	const applied = history('catalog_test');
	assert.ok(applied.startsWith(beforeSuppliers + '\n'));
	assert.match(applied, /create_suppliers/);
	assert.ok(applied.startsWith(priorPeople + '\n'));
	assert.match(applied, /people_name_collation/);
	assert.equal(applied.split('\n')[0], previous);
	assert.match(applied, /create_people/);
	const people = sql('SHOW CREATE TABLE catalog_test.people');
	assert.match(people, /PRIMARY KEY .`id`./);
	assert.match(people, /FOREIGN KEY .`id_congregation`. REFERENCES `congregations` .`id`./);
	assert.match(people, /COLLATE=utf8mb4_spanish_ci/);
	assert.match(people, /KEY `people_first_name_paternal_last_name_maternal_last_name_idx`/);
	assert.equal(sql("SELECT GROUP_CONCAT(COLUMN_NAME ORDER BY ORDINAL_POSITION) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='catalog_test' AND TABLE_NAME='people'"),
		'id,first_name,paternal_last_name,maternal_last_name,sex,birth_date,phone,id_congregation,is_active');
	assert.match(applied, /create_congregations/);
	const table = sql('SHOW CREATE TABLE catalog_test.congregations');
	assert.match(table, /UNIQUE KEY .*congregations_name_key/);
	assert.match(table, /CHARSET=utf8mb4 COLLATE=utf8mb4_spanish_ci/);
	const catalog = spawnSync(process.execPath, ['--input-type=module', '-e',
		`import { checkCongregations } from '${new URL('./congregations.js', import.meta.url)}'; await checkCongregations();`,
	], { ...options, cwd: project, env: { ...env, NODE_ENV: 'production', DATABASE_URL: catalogUrl } });
	assert.ifError(catalog.error);
	assert.ok(!(catalog.stdout + catalog.stderr).includes(password), 'El catálogo expuso la contraseña');
	assert.equal(catalog.status, 0, catalog.stderr);
	// Guarda los nombres en hexadecimal para comparar Unicode sin depender de la consola.
	const rows = () => sql('SELECT id, HEX(name), is_active FROM catalog_test.congregations ORDER BY id');
	const before = rows();
	assert.equal(before.split('\n').length, 7);
	deploy(catalogUrl, null, project);
	assert.equal(history('catalog_test'), applied);
	assert.equal(rows(), before);

	// Fuerza un fallo en una baja concreta para verificar que se revierte la operación completa.
	sql("ALTER TABLE catalog_test.people ADD CONSTRAINT reject_deactivation CHECK (first_name <> 'REVERTIR' OR is_active = 1)");
	const developmentTest = spawnSync(process.execPath, ['--input-type=module', '-e',
		`import { checkPeople } from '${new URL('./people.js', import.meta.url)}';
		import { checkSuppliers } from '${new URL('./suppliers.js', import.meta.url)}';
		await checkPeople();
		await checkSuppliers();`,
	], { ...options, cwd: project, env: { ...env, NODE_ENV: 'development', DATABASE_URL: catalogUrl } });
	assert.ifError(developmentTest.error);
	assert.doesNotMatch(developmentTest.stdout + developmentTest.stderr, /CASA|FICTICIO|contacto@example|0987654321/i);
	assert.doesNotMatch(developmentTest.stdout, /PEREZ|MARIA|0123456789/);
	assert.ok(!(developmentTest.stdout + developmentTest.stderr).includes(password), 'Se expuso la contraseña temporal');
	assert.equal(developmentTest.status, 0, developmentTest.stderr);
	const savedPeople = sql('SELECT * FROM catalog_test.people ORDER BY id');
	const savedSuppliers = sql('SELECT * FROM catalog_test.suppliers ORDER BY id');
	assert.ok(savedPeople);
	deploy(catalogUrl, null, project);
	assert.equal(history('catalog_test'), applied);
	assert.equal(sql('SELECT * FROM catalog_test.people ORDER BY id'), savedPeople);
	assert.equal(sql('SELECT * FROM catalog_test.suppliers ORDER BY id'), savedSuppliers);

	cpSync(`integration/migrations/${first}`, join(migrations, first), { recursive: true });
	deploy(url('upgrade_test'));
	const initial = history('upgrade_test');
	assert.match(initial, /001_create_probe/);
	sql("INSERT INTO upgrade_test.migration_probe VALUES (1, 'preserved')");

	cpSync(`integration/migrations/${second}`, join(migrations, second), { recursive: true });
	deploy(url('fresh_install'));
	const clean = history('fresh_install');
	assert.equal(clean.split('\n').length, 2);
	const schema = structure('fresh_install');
	deploy(url('fresh_install'));
	assert.equal(history('fresh_install'), clean);
	assert.equal(structure('fresh_install'), schema);
	deploy(url('upgrade_test'));
	const upgraded = history('upgrade_test');
	assert.equal(upgraded.split('\n')[0], initial);
	assert.equal(upgraded.split('\n').length, 2);
	assert.match(upgraded, /002_add_active/);
	assert.equal(structure('upgrade_test'), structure('fresh_install'));
	assert.equal(sql('SELECT label, active FROM upgrade_test.migration_probe WHERE id = 1'), 'preserved\t1');

	const connected = { ...options, env: { ...env, DATABASE_URL: url('fresh_install') } };
	execFileSync(process.execPath, [cli, 'migrate', 'status'], connected);
	// Verifica el diagnóstico en un entorno aislado y revisa su salida.
	const checkDatabase = (overrides, expectedStatus) => {
		const result = spawnSync(process.execPath, [resolve('src/config/db/db.check.js')], {
			...options, env: { ...env, ...overrides },
		});
		assert.ifError(result.error);
		const output = result.stdout + result.stderr;
		assert.ok(!output.includes(password) && !output.includes('mysql://'), 'db:check expuso credenciales');
		assert.equal(result.status, expectedStatus, output);
		return output.trim().split(/\r?\n/);
	};

	const targets = [['development', 'fresh_install'], ['production', 'upgrade_test']];
	for (const [mode, name] of targets) {
		writeFileSync(join(cwd, `.env.${mode}`), `DATABASE_URL=${url(name)}`);
	}
	for (const [mode, name] of targets) {
		const defaults = sql(`SELECT DEFAULT_CHARACTER_SET_NAME, DEFAULT_COLLATION_NAME
			FROM information_schema.SCHEMATA WHERE SCHEMA_NAME = '${name}'`);
		assert.equal(defaults, 'utf8mb4\tutf8mb4_spanish_ci');
		assert.deepEqual(checkDatabase({ NODE_ENV: mode }, 0), [
			`Entorno: ${mode}`, `Base: ${name}`, `Versión: ${sql('SELECT VERSION()')}`,
			'Charset: utf8mb4', 'Collation: utf8mb4_spanish_ci',
		]);
	}
	sql('CREATE DATABASE alternate_defaults CHARACTER SET latin1 COLLATE latin1_bin');
	const alternate = checkDatabase({ DATABASE_URL: url('alternate_defaults') }, 0);
	assert.deepEqual(alternate.slice(-2), ['Charset: latin1', 'Collation: latin1_bin']);
	const rejected = url('fresh_install').replace(password, `wrong-${password}`);
	assert.match(checkDatabase({ DATABASE_URL: rejected }, 1).join(' '), /No se pudo consultar/);
	assert.equal(structure('upgrade_test'), schema);
	assert.equal(history('upgrade_test'), upgraded);
	assert.equal(sql('SELECT label, active FROM upgrade_test.migration_probe'), 'preserved\t1');
	// Con --test, Node puede contar el archivo como un éxito aunque no se ejecute ningún caso.
	const http = execFileSync(process.execPath, [
		'--test-reporter=tap', resolve('test/http.test.js'),
	], connected);
	assert.match(http, /^# pass [1-9]\d*$/m, 'Debe aprobarse al menos una prueba HTTP');
	assert.equal(history('fresh_install'), clean);
	assert.equal(structure('fresh_install'), schema);

	const broken = join(migrations, '003_invalid');
	mkdirSync(broken);
	writeFileSync(join(broken, 'migration.sql'), 'ALTER TABLE migration_probe ADD COLUMN ;');
	deploy(url('upgrade_test'), /P3018/);
	assert.equal(history('upgrade_test'), upgraded);
	assert.equal(sql(`SELECT COUNT(*) FROM upgrade_test._prisma_migrations
		WHERE migration_name = '003_invalid' AND finished_at IS NULL`), '1');
});
