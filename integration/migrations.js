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

  function sql(statement) {
    return execFileSync(join(bin, 'mariadb.exe'), [
      '--no-defaults', '--skip-ssl', '--host=127.0.0.1', `--port=${port}`,
      '--user=root', '--batch', '--skip-column-names', '--execute', statement,
    ], { ...options, env: { ...env, MYSQL_PWD: password }, stdio: 'pipe' }).trim();
  }

  let server;
  t.after(async () => {
    try {
      if (server?.pid && server.exitCode === null) {
        const stopped = once(server, 'exit');
        try {
          sql('SHUTDOWN');
        } finally {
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
  for (const file of ['prisma.config.js', 'src/config/env/env.client.js', 'prisma/schema.prisma']) {
    cpSync(file, join(cwd, file));
  }
  const migrations = join(cwd, 'prisma/migrations');
  const url = (db) => `mysql://root:${password}@127.0.0.1:${port}/${db}`;
  function deploy(databaseUrl, expectedError) {
    const result = spawnSync(process.execPath, [cli, 'migrate', 'deploy'], {
      ...options, env: { ...env, DATABASE_URL: databaseUrl },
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
  }
  writeFileSync(join(cwd, '.env'), `DATABASE_URL=${url('fresh_install')}`);
  deploy(undefined, /datasource.url|DATABASE_URL|datasource.*url/i);
  deploy(`mysql://root:${password}@127.0.0.1:1/unreachable`, /P1001/);

  const history = (db) => sql(`SELECT id, migration_name, checksum, finished_at
    FROM ${db}._prisma_migrations WHERE finished_at IS NOT NULL ORDER BY migration_name`);
  const structure = (db) => sql(`SHOW CREATE TABLE ${db}.migration_probe`);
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
  function checkDatabase(overrides, expectedStatus) {
    const result = spawnSync(process.execPath, [resolve('src/db/check.js')], {
      ...options, env: { ...env, ...overrides },
    });
    assert.ifError(result.error);
    const output = result.stdout + result.stderr;
    assert.ok(!output.includes(password) && !output.includes('mysql://'), 'db:check expuso credenciales');
    assert.equal(result.status, expectedStatus, output);
    return output.trim().split(/\r?\n/);
  }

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
