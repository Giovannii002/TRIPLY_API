# TRIPLY API

API con Node.js, Express y pnpm. Usa JavaScript con módulos ES.

## Requisitos

- Node.js 22.12 o posterior de la serie 22, o Node.js 24 en adelante
- pnpm 12.29.0

Si usas nvm, activa primero una versión instalada de Node con `nvm use <version>`.
En PowerShell, puedes usar `pnpm.cmd` si la política de ejecución bloquea `pnpm.ps1`.

## Desarrollo

```sh
pnpm install --frozen-lockfile
pnpm exec prisma validate
pnpm db:generate
pnpm test
pnpm dev
```

El servidor inicia en `http://localhost:3000`. cross-env establece `NODE_ENV=development`, nodemon reinicia el servidor al editar JavaScript en `src/` y Morgan registra método, ruta, estado y duración sin la cadena de consulta. Las pruebas de entorno y rutas públicas funcionan sin MariaDB.

Copia `.env.example` a `.env.development` para desarrollo. En producción usa variables del proceso o un archivo privado `.env.production`. Mantén las credenciales fuera de Git.

| Variable | Fuentes en orden de prioridad |
| --- | --- |
| `NODE_ENV` | Proceso, por defecto `development` |
| `PORT` | Proceso, archivo del entorno, `.env`, 3000 |
| `DATABASE_URL` | Proceso, archivo del entorno |

Si tenías `DATABASE_URL` en `.env`, muévela al archivo del entorno correspondiente. Una URL vacía deja la conexión sin configurar. Antes de cambiar de entorno, comprueba si tu terminal ya tiene una URL exportada, porque prevalece sobre ambos archivos.

## Producción

```sh
pnpm start
```

cross-env establece `NODE_ENV=production` y arranca Node sin nodemon ni Morgan. Genera el cliente antes de retirar las dependencias de desarrollo y conserva `generated/prisma/` en el despliegue.

## MariaDB y Prisma

En MariaDB 12.3.4 crea una base vacía por entorno con una cuenta que tenga permiso para crear bases. Este ejemplo usa `triply_dev`. Para producción sustituye el nombre en ambas sentencias por el que corresponda, por ejemplo `triply_prod`.

```sql
CREATE DATABASE triply_dev CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci;

SELECT DEFAULT_CHARACTER_SET_NAME, DEFAULT_COLLATION_NAME
FROM information_schema.SCHEMATA
WHERE SCHEMA_NAME = 'triply_dev';
```

Comprueba que devuelve `utf8mb4` y `utf8mb4_spanish_ci`. Revisa también las cláusulas de cada migración SQL, que pueden establecer otros valores por tabla.

Descomenta `DATABASE_URL` en el archivo privado y sustituye el usuario, contraseña, servidor, puerto y base del ejemplo. Codifica los caracteres reservados de las credenciales, por ejemplo `@` como `%40`.

Tras generar el cliente, ejecuta `pnpm db:check`. Muestra entorno, base seleccionada, versión, charset y collation mediante una consulta de lectura. Comprueba el destino antes de migrar. Si falta la URL o falla la conexión, el comando termina con código 1. Las rutas públicas siguen disponibles sin configurar la base.

Prisma y la comprobación usan desarrollo por defecto. Para comprobar producción sin modificar el entorno de la terminal, ejecuta `pnpm exec cross-env NODE_ENV=production node src/db/check.js`. Para la CLI de Prisma establece también `NODE_ENV=production` en el proceso correspondiente.

### Migraciones del proyecto

El esquema inicial aún no tiene modelos. Cuando se defina el primero, sigue estos pasos.

1. Edita `prisma/schema.prisma`. En una base de desarrollo con permisos para crear una base auxiliar, ejecuta `pnpm exec prisma migrate dev --create-only --name <name>`. Sustituye `<name>` por un nombre descriptivo en inglés.
2. Revisa el SQL, aplica con `pnpm exec prisma migrate dev` y regenera el cliente con `pnpm db:generate`. Versiona el esquema y `prisma/migrations/` juntos. Corrige migraciones ya aplicadas mediante otra migración.
3. En el entorno de destino, usa la CLI de Prisma antes de retirar las dependencias de desarrollo. Aplica los cambios revisados con `pnpm exec prisma migrate deploy` y comprueba el historial con `pnpm exec prisma migrate status`. El servidor nunca migra al arrancar.

Si una migración falla, revisa el historial y los cambios parciales antes de reintentar. Evita reiniciar una base con datos que quieras conservar.

### Prueba de integración en Windows

Ejecuta `pnpm test:migrations` después de generar el cliente. Requiere los binarios de MariaDB 12.3.4 para Windows. Si están en otra carpeta, define `MARIADB_BIN` en la terminal con la ruta a `bin`. La ruta predeterminada es `C:\Program Files\MariaDB 12.3\bin`.

La prueba inicia una instancia temporal en la interfaz local con un puerto libre y credenciales aleatorias. Usa dos bases desechables para comparar una instalación limpia y una actualización con datos. También comprueba la repetición, los errores y el historial. Al terminar, cierra la instancia y elimina sus archivos. Los ejemplos de `integration/migrations/` son exclusivos de esta prueba. La prueba ignora la conexión del proyecto.

## Organización

`src/server.js` inicia el proceso y `src/app.js` compone Express. Agrupa las nuevas rutas, reglas y consultas por funcionalidad en `src/features/<feature>/`. Usa nombres en inglés para archivos, carpetas y rutas HTTP.

Desde un módulo en `src/`, importa solo lo que necesites.

```js
import { config } from './config/env/env.client.js';
import { getDatabase } from './config/db/db.client.js';
```

Solo `env.client.js` lee las variables de entorno. Expone `config.env.nodeEnv`, `config.env.port` y `config.db.url`. El módulo `db.client.js` exporta la configuración del pool como `poolConfig`. Evita imprimir estos objetos porque contienen credenciales. Llama a `getDatabase()` cuando necesites consultar la base. El proceso comparte una instancia de Prisma y el adaptador administra el pool. Evita cerrar el cliente después de cada petición.

## Rutas

- `GET /`: mensaje de bienvenida.
- `GET /health`: devuelve `{ "status": "ok" }`.

Las rutas inexistentes y los errores devuelven respuestas JSON. Un cuerpo JSON mal formado recibe HTTP 400 con `{"error":"JSON inválido"}`. Los demás errores 4xx del analizador conservan su estado y devuelven `{"error":"Solicitud inválida"}`.

## Proceso y calidad

### Codex en Triply

Abre una sesión nueva de confianza desde la raíz del repositorio. [Ponytail 5.3.3](https://github.com/DietrichGebert/ponytail) prioriza soluciones sencillas y [Caveman 5.1.0](https://github.com/JuliusBrussee/caveman) acorta las respuestas. Ambos se aplican por defecto mediante [AGENTS.md](AGENTS.md). El proyecto incluye las habilidades principales con sus licencias, sin hooks, proxy ni modos adicionales.

Para desactivar uno, cambia solo su `enabled` a `false` en [.codex/config.toml](.codex/config.toml) y abre otra sesión. Para reactivarlo usa `true`. También puedes pedir «desactiva Ponytail» o «desactiva Caveman» durante una conversación.

Comprueba el catálogo con `codex plugin list --marketplace triply --available --json`. En otra máquina, si aún no hay una copia instalada en caché, el agente lee la habilidad desde `plugins/`. Evita `codex plugin add` para esta configuración porque también activa el complemento en el perfil del usuario.

### Flujo de trabajo

El proyecto usa Spec-Driven Development (SDD), principios SOLID aplicados de forma proporcional y reglas Anti Slop para mantener cambios claros y verificables.

- [Guía de trabajo y criterios de calidad](CONSTITUTION.md)
- [Especificaciones y plantillas](specs/README.md)
- [Instrucciones para agentes](AGENTS.md)
