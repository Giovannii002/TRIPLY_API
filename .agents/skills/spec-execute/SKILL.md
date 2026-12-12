---
name: spec-execute
description: Implementar o retomar tareas de una especificación de Triply lista o en curso, incluida la corrección de hallazgos y la aplicación de migraciones en desarrollo. Corresponde a la etapa 4 del flujo SDD.
---
# Ejecutar el plan

Lee `CONSTITUTION.md` y `specs/template/README.md` desde la raíz del proyecto. Identifica la carpeta en `specs/` por ID, nombre o rama registrada. Si hay varias candidatas, pide el ID antes de editar. Lee los archivos 1 a 4 y consulta las incidencias de validación o revisión si existen. Contrasta las tareas marcadas con el código y el estado de Git. Comprueba que la rama corresponde al trabajo antes de modificar código.

- Parte de `lista` o `en curso`. Si el plan está incompleto, señala qué definición falta. Si ya se cerró, identifica el cambio solicitado antes de reabrir trabajo.
- Al empezar, registra `en curso` en `1.spec.md`. Respeta la selección de tareas del usuario. En ausencia de una selección, avanza por las pendientes en orden de dependencia.
- Implementa el comportamiento y sus pruebas según el diseño. Consulta los scripts reales en `package.json` y ejecuta las comprobaciones pertinentes. Registra sus resultados en `5.validation.md` e identifica evidencia anterior afectada por los cambios.
- Marca en `3.tasks.md` solo lo realizado. Actualiza la lista e impedimentos de `4.implementation.md`. Si una decisión modifica el alcance, documenta lo confirmado en la especificación y ajusta diseño y tareas antes de continuar. Aísla las dudas bloqueantes y sigue con tareas independientes.

## Migraciones en desarrollo

Cuando la tarea incluya cambios de esquema o migraciones en `prisma/migrations/`, aplica las migraciones de la entrega en la base de desarrollo antes de marcar la tarea como terminada. Al retomar, comprueba también las migraciones ya creadas. Respeta cualquier límite explícito del usuario.

1. Revisa el SQL y su correspondencia con `prisma/schema.prisma`. Ejecuta `pnpm exec prisma validate`, `pnpm db:generate` y `pnpm test:migrations`. La prueba temporal complementa el despliegue en desarrollo.
2. Verifica el destino efectivo con `pnpm db:check` y `pnpm exec prisma migrate status`. Comprueba entorno, servidor y base sin exponer credenciales. La variable `DATABASE_URL` del proceso prevalece sobre el archivo del entorno. No despliegues en producción ni en un destino incierto.
3. Si el historial está al día, registra el resultado y omite el despliegue. Si el único motivo de la salida no exitosa de `migrate status` son migraciones pendientes de la entrega, ejecuta `pnpm exec prisma migrate deploy` en el mismo destino. Prisma aplica **todas** las pendientes. Ante migraciones ajenas, divergencias, errores previos o riesgo de pérdida de datos sin autorización, detén el despliegue y documenta el bloqueo.
4. Repite `pnpm exec prisma migrate status` y verifica el cambio con una consulta de lectura o una prueba específica. Si falla el despliegue o su resultado es incierto, inspecciona el historial antes de reintentar. No uses `reset`, `db push` ni marques migraciones como aplicadas para ocultar fallos.

Registra en `5.validation.md` las migraciones, el entorno y los resultados de la prueba temporal y del despliegue por separado. Si falta aplicar o verificar una migración, deja la tarea pendiente y anota el impedimento en `4.implementation.md`.

## Fin de la etapa

Revisa el diff. Informa tareas realizadas y pendientes, comprobaciones y bloqueos. Deja la especificación en curso para la validación independiente. Termina sin iniciar otra etapa.
