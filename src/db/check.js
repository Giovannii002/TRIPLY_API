import '../environment.js';
import { getDatabase } from './client.js';

let db;
try {
  db = getDatabase();
  const [row] = await db.$queryRaw`SELECT VERSION() AS version`;
  console.log('Conexión verificada:', row.version);
} catch {
  console.error(process.env.DATABASE_URL
    ? 'No se pudo consultar MariaDB. Revisa la conexión y los permisos.'
    : 'Falta DATABASE_URL.');
  process.exitCode = 1;
} finally {
  await db?.$disconnect();
}
