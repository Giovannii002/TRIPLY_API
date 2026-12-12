import { existsSync } from 'node:fs';

const production = process.env.NODE_ENV === 'production';
const environmentFile = production ? '.env.production' : '.env.development';

for (const file of [environmentFile, '.env']) {
  if (existsSync(file)) process.loadEnvFile(file);
}
