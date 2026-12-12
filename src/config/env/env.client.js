import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';

// Lee un archivo opcional sin modificar el entorno del proceso.
const readEnv = (path) => {
	return existsSync(path) ? parseEnv(readFileSync(path, 'utf8')) : {};
};

const nodeEnv = process.env.NODE_ENV ?? 'development';
const active = readEnv(nodeEnv === 'production' ? '.env.production' : '.env.development');

export const config = {
	env: {
		nodeEnv,
		port: Number(process.env.PORT ?? active.PORT ?? readEnv('.env').PORT ?? 3000),
	},
	db: {
		url: process.env.DATABASE_URL ?? active.DATABASE_URL,
	},
};
