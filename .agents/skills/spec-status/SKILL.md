---
name: spec-status
description: Consultar el avance SDD de Triply, identificar la especificación activa o una indicada por ID y recomendar el siguiente paso según las tareas, la evidencia y Git. Solo lectura.
---

# Identificar el trabajo activo

Usa esta consulta para responder «¿dónde vamos?» o «¿qué sigue?». No ejecutes la acción recomendada. No edites archivos, cambies de rama, hagas fetch, corras pruebas ni modifiques Git o GitHub.

## Determinar la especificación

1. Lee `CONSTITUTION.md`, `specs/README.md` y `specs/template/README.md`. Enumera las carpetas numeradas de `specs/`, excluyendo la plantilla. Extrae ID, título, estado y rama de cada `1.spec.md`. Señala documentos ausentes, IDs duplicados o estados desconocidos sin inventar datos. El estado declarado en ese archivo prevalece sobre notas históricas.
2. Contrasta con `git --no-optional-locks status -sb`, ramas, worktrees y cambios locales pertinentes. Los archivos sin seguimiento también cuentan cuando corresponden a la entrega. Las herramientas o cambios ajenos no reabren una especificación.
3. Si el usuario indica ID, nombre o rama, informa sobre esa selección aunque esté cerrada. Si no existe, muestra las opciones disponibles. Sin filtro, prioriza la coincidencia exacta de una rama de trabajo con su especificación pendiente. En `dev`, `main` o sin coincidencia, prioriza las candidatas con cambios atribuibles o PR activo, luego las que están en curso, listas y en borrador, en ese orden. Incluye las completadas que todavía requieren entrega. Si empatan, muestra las candidatas con su motivo y pide elegir el ID. Nunca decidas solo por fecha o número.
4. Para distinguir cierre documental y entrega, consulta el historial de `dev`, las referencias existentes y, cuando sea necesario, GitHub en modo lectura. Busca el PR de la rama hacia `dev`, comprueba su identidad, fusión y commit resultante. Contempla squash, rebase y ramas ya eliminadas. Un PR cerrado sin fusión o una rama ausente no prueban integración. Si no puedes confirmar el estado remoto, indica qué falta verificar. Un registro de revisión anterior a la publicación no invalida una fusión confirmada.

## Recomendar una acción

Lee los documentos 1 a 6 de la candidata. Distingue el estado declarado de la etapa efectiva. Cuenta las tareas T por ID único en `3.tasks.md`, incluidas tablas Markdown, y separa los hallazgos R. Considera dependencias e impedimentos de `4.implementation.md`. Contrasta los criterios con la evidencia más reciente de `5.validation.md` y el resultado de `6.review.md`. Descarta ejemplos, texto de plantilla y hallazgos ya resueltos. Distingue las pruebas de implementación de la validación independiente. Identifica cambios funcionales posteriores a las pruebas sin invalidarlas solo por el cierre documental.

Elige el primer paso aplicable al trabajo pendiente. Sustituye los identificadores por los reales.

| Situación | Recomendación |
| --- | --- |
| Falta una decisión bloqueante o la especificación está en borrador | Nombra la decisión o documento pendiente y recomienda `$spec-new NNN` para continuar esa especificación. |
| Fallo reproducido, hallazgo bloqueante abierto o tarea ejecutable pendiente | Recomienda `$spec-execute NNN T-XX` o `$spec-execute NNN corrige R-XX` con la primera tarea desbloqueada o el hallazgo concreto. Si el obstáculo es externo, indica antes cómo desbloquearlo. |
| Implementación o corrección terminada sin validación independiente vigente | Recomienda `$spec-validate NNN` y señala los criterios afectados. |
| Validación satisfactoria con revisión o cierre documental pendiente | Recomienda `$spec-review NNN`. |
| Completada y revisada, pendiente de publicación, fusión o limpieza confirmada | Recomienda `$spec-close NNN`. Si hay un PR, enlázalo. Si requiere intervención, indica primero la acción humana. Si ya se fusionó, limita la recomendación a la limpieza pendiente. |
| Sin candidatas pendientes y sin dudas de integración | Indica que no hay especificación activa y sugiere `$spec-new` con el siguiente ID libre, sin crear carpetas ni ramas. |

Si se consultó una especificación ya integrada, informa que terminó. Si hay otras activas, sugiere consultarlas antes de iniciar otra. Si no hay pruebas suficientes para decidir, recomienda la comprobación concreta que falta en vez de asumir éxito o repetir una publicación.

## Respuesta

Responde en español y de forma breve. Indica ID y nombre con enlace a la especificación, estado, rama, tareas completadas sobre el total, bloqueos relevantes y un único siguiente paso con su motivo. Incluye el PR cuando esté confirmado. Si no hay trabajo activo, resume la última entrega confirmada si existe. No presentes un comando sugerido como ejecutado.
