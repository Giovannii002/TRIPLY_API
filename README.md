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

Copia `.env.example` a `.env.development` o `.env.production` según corresponda. Las variables del proceso tienen prioridad, seguidas del archivo del entorno y finalmente de `.env`. Reserva este último para valores compartidos. Mantén las credenciales fuera de Git.

## Producción

```sh
pnpm start
```

cross-env establece `NODE_ENV=production` y arranca Node sin nodemon ni Morgan. Genera el cliente antes de retirar las dependencias de desarrollo y conserva `generated/prisma/` en el despliegue.

## MariaDB y Prisma

Para MariaDB 12.3.4, configura `DATABASE_URL` con el formato del ejemplo y ejecuta `pnpm db:check`. La comprobación consulta la versión sin modificar datos. Las rutas públicas funcionan sin configurar la base. Los comandos de Prisma y de comprobación usan desarrollo por defecto. Para producción, establece `NODE_ENV=production` en el proceso antes de ejecutarlos.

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

`src/server.js` inicia el proceso y `src/app.js` compone Express. Agrupa las nuevas rutas, reglas y consultas por funcionalidad en `src/features/<feature>/`. Usa `getDatabase()` de `src/db/client.js` para compartir el cliente en el proceso. Usa nombres en inglés para archivos, carpetas y rutas HTTP.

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
