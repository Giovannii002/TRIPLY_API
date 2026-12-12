---
name: spec-execute
description: Implementar o retomar tareas de una especificación de Triply lista o en curso, incluida la corrección de hallazgos. Corresponde a la etapa 4 del flujo SDD.
---
# Ejecutar el plan

Lee `CONSTITUTION.md` y `specs/template/README.md` desde la raíz del proyecto. Identifica la carpeta en `specs/` por ID, nombre o rama registrada. Si hay varias candidatas, pide el ID antes de editar. Lee los archivos 1 a 4 y consulta las incidencias de validación o revisión si existen. Contrasta las tareas marcadas con el código y el estado de Git. Comprueba que la rama corresponde al trabajo antes de modificar código.

- Parte de `lista` o `en curso`. Si el plan está incompleto, señala qué definición falta. Si ya se cerró, identifica el cambio solicitado antes de reabrir trabajo.
- Al empezar, registra `en curso` en `1.spec.md`. Respeta la selección de tareas del usuario. En ausencia de una selección, avanza por las pendientes en orden de dependencia.
- Implementa el comportamiento y sus pruebas según el diseño. Consulta los scripts reales en `package.json` y ejecuta las comprobaciones pertinentes. Registra sus resultados en `5.validation.md` e identifica evidencia anterior afectada por los cambios.
- Marca en `3.tasks.md` solo lo realizado. Actualiza la lista e impedimentos de `4.implementation.md`. Si una decisión modifica el alcance, documenta lo confirmado en la especificación y ajusta diseño y tareas antes de continuar. Aísla las dudas bloqueantes y sigue con tareas independientes.

Revisa el diff. Informa tareas realizadas y pendientes, comprobaciones y bloqueos. Deja la especificación en curso para la validación independiente. Termina sin iniciar otra etapa.
