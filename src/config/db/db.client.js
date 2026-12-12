import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../../../generated/prisma/index.js';
import { config } from '../env/env.client.js';

export const poolConfig = config.db.url;
let client;

export function getDatabase() {
  if (!poolConfig) throw new Error('Falta DATABASE_URL');
  if (!client) {
    const url = URL.parse(poolConfig);
    if (url?.protocol !== 'mysql:' || !url.hostname || url.pathname.length < 2) {
      throw new Error('DATABASE_URL inválida');
    }
    client = new PrismaClient({ adapter: new PrismaMariaDb(poolConfig) });
  }
  return client;
}
