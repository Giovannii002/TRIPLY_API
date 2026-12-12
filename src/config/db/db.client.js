import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../../../generated/prisma/index.js';
import { config } from '../env/env.client.js';
import { isWriteConflict } from '../errors/errors.config.js';

export const poolConfig = config.db.url;
let client;

export class DatabaseConfigurationError extends Error {}

// Repite solo escrituras atómicas revertidas por contención entre solicitudes.
export const retryWrite = async operation => {
	for (let attempt = 1; ; attempt++) {
		try {
			return await operation();
		} catch (error) {
			if (!isWriteConflict(error) || attempt >= 3) throw error;
		}
	}
};

// Inicializa Prisma en el primer acceso y comparte el cliente del proceso.
export const getDatabase = () => {
	if (!poolConfig) throw new DatabaseConfigurationError('Falta DATABASE_URL');
	if (!client) {
		const url = URL.parse(poolConfig);
		if (url?.protocol !== 'mysql:' || !url.hostname || url.pathname.length < 2) {
			throw new DatabaseConfigurationError('DATABASE_URL inválida');
		}
		client = new PrismaClient({ adapter: new PrismaMariaDb(poolConfig) });
	}
	return client;
};
