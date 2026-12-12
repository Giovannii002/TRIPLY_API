# TRIPLY API

API con Node.js, Express y pnpm. Usa JavaScript con módulos ES.

## Requisitos

- Node.js 22.12 o posterior de la serie 22, o Node.js 24 en adelante. Para ESLint en la serie 22 usa al menos 22.13.
- pnpm 12.29.0

Si usas nvm, activa primero una versión instalada de Node con `nvm use <version>`.
En PowerShell, puedes usar `pnpm.cmd` si la política de ejecución bloquea `pnpm.ps1`.

## Desarrollo

```sh
pnpm install --frozen-lockfile
pnpm exec prisma validate
pnpm db:generate
pnpm lint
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

Prisma y la comprobación usan desarrollo por defecto. Para comprobar producción sin modificar el entorno de la terminal, ejecuta `pnpm exec cross-env NODE_ENV=production node src/config/db/db.check.js`. Para la CLI de Prisma establece también `NODE_ENV=production` en el proceso correspondiente.

### Migraciones del proyecto

La migración inicial crea `congregations`. Para preparar una base vacía, comprueba primero el destino con `pnpm db:check`. Aplica el SQL versionado con `pnpm exec prisma migrate deploy`, comprueba el historial con `pnpm exec prisma migrate status` y genera el cliente con `pnpm db:generate` antes de iniciar la API.

Para cambiar el esquema en desarrollo, sigue estos pasos.

1. Edita `prisma/schema.prisma`. En una base de desarrollo con permisos para crear una base auxiliar, ejecuta `pnpm exec prisma migrate dev --create-only --name <name>`. Sustituye `<name>` por un nombre descriptivo en inglés.
2. Revisa el SQL, aplica con `pnpm exec prisma migrate dev` y regenera el cliente con `pnpm db:generate`. Versiona el esquema y `prisma/migrations/` juntos. Corrige migraciones ya aplicadas mediante otra migración.
3. En el entorno de destino, usa la CLI de Prisma antes de retirar las dependencias de desarrollo. Aplica los cambios revisados con `pnpm exec prisma migrate deploy` y comprueba el historial con `pnpm exec prisma migrate status`. El servidor nunca migra al arrancar.

Si una migración falla, revisa el historial y los cambios parciales antes de reintentar. Evita reiniciar una base con datos que quieras conservar.

### Prueba de integración en Windows

Ejecuta `pnpm test:migrations` después de generar el cliente. Requiere los binarios de MariaDB 12.3.4 para Windows. Si están en otra carpeta, define `MARIADB_BIN` en la terminal con la ruta a `bin`. La ruta predeterminada es `C:\Program Files\MariaDB 12.3\bin`.

La prueba inicia una instancia temporal en la interfaz local con un puerto libre y credenciales aleatorias. Aplica las migraciones de `prisma/migrations/` en una base vacía, ejercita el catálogo por HTTP y repite el despliegue con datos. En bases separadas utiliza los ejemplos de `integration/migrations/` para comparar una instalación limpia y una actualización y comprobar errores e historial. La prueba ignora la conexión del proyecto y elimina la instancia temporal al terminar.

## Organización

`src/server.js` inicia el proceso y `src/app.js` compone Express. Cada módulo de negocio vive en `src/modules/<module>/`. Usa nombres en inglés para archivos, carpetas y rutas HTTP.

En [congregaciones](src/modules/congregations/), `schema.js` declara las entradas con Zod. Cada endpoint de `routes.js` pasa el esquema a [validateSchema](src/middleware/validateSchema.middleware.js) antes del controlador. Una entrada inválida recibe HTTP 400. Con datos válidos, `controller.js` lee `res.locals.validated`, invoca `services.js` y responde. El servicio aplica las reglas del catálogo y `model.js` consulta Prisma.

Los errores comunes y los de cada módulo se definen en [errors.config.js](src/config/errors/errors.config.js). Para personalizar un módulo, crea un mapa de códigos a `{ status, message }` y registra [handleErrors](src/middleware/errors.middleware.js) después de su router en `src/app.js`, como en `app.use('/congregations', congregations, handleErrors(congregationErrors))`. Los fallos de conexión comparten el 503. Los errores inesperados devuelven 500 con un mensaje genérico.

Usa funciones flecha con un comentario breve sobre su propósito y tabuladores para la sangría. Ejecuta `pnpm lint` para comprobar el formato y `pnpm lint:fix` para corregirlo. La [configuración de ESLint](eslint.config.js) excluye dependencias y código generado.

Desde un módulo en `src/`, importa solo lo que necesites.

```js
import { config } from './config/env/env.client.js';
import { getDatabase } from './config/db/db.client.js';
```

Solo `env.client.js` lee las variables de entorno. Expone `config.env.nodeEnv`, `config.env.port` y `config.db.url`. El módulo `db.client.js` exporta la configuración del pool como `poolConfig`. Evita imprimir estos objetos porque contienen credenciales. Llama a `getDatabase()` cuando necesites consultar la base. El proceso comparte una instancia de Prisma y el adaptador administra el pool. Evita cerrar el cliente después de cada petición.

## Rutas

- `GET /`: mensaje de bienvenida.
- `GET /health`: devuelve `{ "status": "ok" }`.

### Congregaciones

El [catálogo](specs/003-congregations/1.spec.md) requiere la migración inicial. Las escrituras usan `Content-Type: application/json`. Esta versión carece de autenticación.

| Método y ruta | Ejemplo de cuerpo | Respuesta |
| --- | --- | --- |
| POST /congregations | `{"name":"Centro"}` | 201 con la congregación activa |
| GET /congregations | Sin cuerpo ni parámetros | 200 con las activas en orden alfabético o `[]` |
| GET /congregations/1 | Sin cuerpo | 200 con el registro, incluso inactivo |
| PATCH /congregations/1 | `{"name":"Centro Norte"}` | 200 con el registro actualizado |
| PATCH /congregations/1 | `{"isActive":false}` | 200 con el mismo ID y estado inactivo |
| PATCH /congregations/1 | `{"isActive":true}` | 200 con el registro reactivado |

Ejemplo de respuesta al crear una congregación con ID generado.

```json
{"id":1,"name":"Centro","isActive":true}
```

Usa el ID devuelto para consultar o editar. PATCH admite uno o ambos campos y conserva los omitidos. El nombre debe tener de 1 a 150 caracteres tras recortar los espacios exteriores. El índice único incluye registros inactivos. «Belén» y «BELEN» coinciden, mientras «Peña» y «Pena» se distinguen.

Los errores siguen la forma `{"error":"Congregación no encontrada"}`. Una solicitud inválida devuelve 400, un ID inexistente 404, un nombre duplicado 409 y una conexión no disponible 503.

### Personas

El [catálogo de personas](specs/004-people/1.spec.md) se habilita únicamente en `development`. Usa datos ficticios. No hay autenticación. Aplica las migraciones y genera el cliente Prisma antes de utilizar la API, incluida la baja de congregaciones.

La API normaliza nombre y apellidos a Unicode NFC en altas, ediciones y filtros. La migración `people_name_collation` compone la Ñ en datos previos y usa `utf8mb4_uca1400_spanish_ai_ci` en esas tres columnas. Pérez y Perez coinciden. Peña y Pena se distinguen.

| Método y ruta | Resultado |
| --- | --- |
| POST /people | 201 con ID generado y estado activo |
| GET /people | 200 con un arreglo paginado de personas activas por defecto |
| GET /people/1 | 200 con el detalle, incluso si la persona está inactiva |
| PATCH /people/1 | 200 con los cambios y el mismo ID |

Ejemplo de alta con el ID de una congregación activa.

```json
{"firstName":"Ana","paternalLastName":"López","maternalLastName":"Pérez","sex":"MUJER","congregationId":2,"birthDate":"2000-02-29","phone":"0123456789"}
```

Nombre y apellidos se guardan en mayúsculas, con un máximo de 100 caracteres por campo. `sex` admite `HOMBRE` y `MUJER`. La fecha de nacimiento y el teléfono son opcionales. Envía una fecha válida no futura en `YYYY-MM-DD` y el teléfono como texto de diez dígitos. En PATCH, omite campos para conservarlos o usa `null` para retirar fecha o teléfono.

Si el nombre completo coincide con otra persona, incluso inactiva o de otra congregación, el alta o cambio de nombre devuelve 409 sin escribir. Consulta las coincidencias y repite la operación con `"confirmHomonym":true` solo si son personas distintas. La confirmación no modifica la otra identidad ni permite usar una congregación inactiva.

Ejemplo de búsqueda: `GET /people?firstName=ANA&lastName=PEREZ&congregationId=2&page=1&pageSize=20`. Los filtros son opcionales y se combinan por igualdad, sin distinguir acentos. `lastName` busca en ambos apellidos. También puedes filtrar por `id` y consultar inactivos con `isActive=false`. El orden es apellido paterno, materno, nombre e ID. La página inicial es 1 y el tamaño predeterminado es 20, con máximo 100.

Desactivar una congregación desactiva a todas sus personas en la misma transacción. Reactivar la congregación conserva las bajas individuales. Para reactivar a una persona, envía `{"isActive":true}` mediante PATCH. El destino de un alta, traslado o reactivación debe estar activo. Una congregación inactiva devuelve 409 y una referencia inexistente devuelve 404.

### Proveedores

El [catálogo de proveedores](specs/005-suppliers/1.spec.md) se habilita en desarrollo sin autenticación. Usa datos ficticios. Aplica las migraciones y genera Prisma Client antes de iniciar la API.

| Método y ruta | Resultado |
| --- | --- |
| POST /suppliers | 201 con el proveedor activo |
| GET /suppliers | 200 con una página de proveedores |
| GET /suppliers/1 | 200 con el detalle o 404 si no existe |
| PATCH /suppliers/1 | 200 con el proveedor actualizado |

Alta mínima con `Content-Type: application/json`

```json
{"commercialName":"Hotel Central","type":"HOSPEDAJE"}
```

Cada proveedor tiene un solo tipo, `TRANSPORTE` o `HOSPEDAJE`. El nombre comercial y el tipo forman una clave única, incluso para inactivos. Una colisión devuelve 409. Los nombres se guardan en mayúsculas y NFC con un máximo de 150 caracteres. El único contacto admite `contactName`, `phone` de diez dígitos como texto y `email` de hasta 150 caracteres. Son opcionales. En PATCH omite campos para conservarlos o envía `null` para retirar datos de contacto.

Ejemplo de búsqueda por igualdad sin distinguir acentos, `GET /suppliers?commercialName=HOTEL%20CENTRAL&type=HOSPEDAJE&page=1&pageSize=20`. Puedes combinar esos filtros con `id` e `isActive`. Se muestran activos por defecto e inactivos con `isActive=false`. El orden es nombre comercial, tipo e ID. El tamaño máximo de página es 100.

El estado es de solo lectura. Enviar `isActive` en el cuerpo devuelve 400. La 005 permite editar el tipo y no incluye bajas. Al incorporar los contratos deberá bloquearse el cambio de tipo y la baja si existe algún contrato activo.

### Errores generales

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
