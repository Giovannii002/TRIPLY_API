import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

for (const mode of ['development', 'production']) {
  test(`prioridad de variables en ${mode}`, (t) => {
    const cwd = mkdtempSync(join(tmpdir(), 'triply-env-'));
    t.after(() => rmSync(cwd, { recursive: true, force: true }));
    writeFileSync(join(cwd, '.env'), 'PORT=3000\nSHARED=yes\n');
    writeFileSync(join(cwd, '.env.development'), 'PORT=3001\nEXTERNAL=dev\n');
    writeFileSync(join(cwd, '.env.production'), 'PORT=3002\nEXTERNAL=prod\n');

    const result = spawnSync(process.execPath, [
      '--import', new URL('../src/environment.js', import.meta.url).href,
      '-e', 'console.log(process.env.PORT, process.env.SHARED, process.env.EXTERNAL)',
    ], { cwd, env: { NODE_ENV: mode, EXTERNAL: 'process' }, encoding: 'utf8' });

    assert.equal(result.status, 0, result.stderr);
    const port = mode === 'development' ? 3001 : 3002;
    assert.equal(result.stdout.trim(), `${port} yes process`);
  });
}
