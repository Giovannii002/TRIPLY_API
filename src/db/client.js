import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../../generated/prisma/index.js';

let client;

export function getDatabase() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('Falta DATABASE_URL');

  client ??= new PrismaClient({ adapter: new PrismaMariaDb(url) });
  return client;
}
