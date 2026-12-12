import { config } from '../config/env/env.client.js';
import { getDatabase } from '../config/db/db.client.js';

let db;
try {
  db = getDatabase();
  const [row] = await db.$queryRaw`
    SELECT DATABASE() AS dbName, VERSION() AS serverVersion,
           DEFAULT_CHARACTER_SET_NAME AS dbCharset, DEFAULT_COLLATION_NAME AS dbCollation
    FROM information_schema.SCHEMATA
    WHERE SCHEMA_NAME = DATABASE()
  `;
  if (!row) throw new Error('Base no seleccionada');
  console.log(`Entorno: ${config.env.nodeEnv}
Base: ${row.dbName}
Versión: ${row.serverVersion}
Charset: ${row.dbCharset}
Collation: ${row.dbCollation}`);
} catch {
  console.error(config.db.url
    ? 'No se pudo consultar MariaDB. Revisa la conexión y los permisos.'
    : 'Falta DATABASE_URL.');
  process.exitCode = 1;
} finally {
  await db?.$disconnect();
}
