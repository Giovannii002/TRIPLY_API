---
name: spec-close
description: Publicar e integrar en dev una especificación completada de Triply, o retomar su PR y limpiar ramas tras la fusión. Usar cuando se solicite ese cierre operativo, no para la revisión documental de spec-review.
---

# Publicar y cerrar una especificación

Una petición de ejecutar `$spec-close` cubre el flujo completo descrito aquí, salvo los límites expresos del usuario. Si solo pide consultar, simular, crear la skill o revisar una especificación, no publiques ni borres nada. Comprueba el alcance autorizado antes de cada operación. No vuelvas a pedir una autorización ya otorgada. Nunca promociones a `main`.

## Identificar la entrega y reanudar

Lee `CONSTITUTION.md`, `AGENTS.md` y los archivos 1 a 6 de la especificación. Usa el ID, la rama registrada o el PR indicado. Si la identidad es ambigua, pregunta solo por el dato que falta. Confirma el repositorio de Triply y que las URL de lectura y escritura de `origin` correspondan al mismo destino. No muestres credenciales.

Actualiza referencias con `git fetch origin`. Inspecciona el estado, las ramas, los worktrees y los PR abiertos y cerrados de la rama de origen hacia `dev` en ese repositorio. Usa el conector de GitHub y Git local. Si faltan datos, usa la API autenticada o `gh` si está disponible. No deduzcas el resultado de una operación remota por su salida local.

- Si el PR correspondiente ya se fusionó, comprueba su identidad y los SHA y pasa a la limpieza. No recrees la rama aunque GitHub ya la haya borrado. Distingue un PR histórico de una rama reutilizada.
- Si está abierto, reutilízalo. Si se cerró sin fusionar, conserva las ramas y comunica el motivo antes de reabrir o crear otro.
- Ante un timeout o respuesta ambigua, consulta el estado real antes de reintentar. No dupliques commits, PR ni fusiones.

## Commit, publicación y PR

1. Exige estado `completada`, revisión sin bloqueos y validación vigente para el contenido que se publicará. Contrasta la base común con `origin/dev`, los commits exclusivos, el índice, los cambios sin preparar y los archivos nuevos. Distingue el cierre documental posterior a la huella de validación de cambios funcionales. Si faltan pruebas vigentes o hay cambios funcionales posteriores, indica qué debe volver a validarse o revisarse.
2. Trabaja solo en la rama de la especificación. Si no puedes cambiar de rama sin arrastrar cambios, detente. Nunca publiques directamente en `dev` o `main`. Excluye secretos, archivos de entorno reales, dependencias instaladas, artefactos y trabajo ajeno. Prepara rutas o fragmentos explícitos. Conserva intacto cualquier cambio ajeno, incluso si estaba preparado. Si no puedes aislarlo, explica el bloqueo.
3. Revisa el contenido exacto que vas a confirmar y ejecuta `git diff --cached --check` sobre las rutas pertinentes. Crea commits pequeños con los prefijos de la Constitución. Si todo está confirmado, reutiliza los commits. Comprueba el diff completo que recibirá `dev`. Publica solo la rama de trabajo en `origin` mediante avance rápido o creación, sin forzar ni reescribir historial. Verifica el SHA remoto.
4. Crea o actualiza un único PR de esa rama hacia `dev` según `.github/pull_request_template.md`. Incluye problema, resultado, enlace a la especificación, comprobaciones reales y riesgos. Conserva las aportaciones humanas. Si ya existe un PR, respeta su estado de borrador y su propósito. Comparte el enlace cuando esté disponible.

## Decidir la fusión

Consulta para la versión publicada el estado del PR, origen y destino, SHA, permisos, reglas aplicables, conflictos, revisiones, conversaciones bloqueantes y controles de CI. Distingue un repositorio sin controles configurados de uno cuyos resultados no puedes consultar.

- **En espera.** Si GitHub está calculando la fusión, hay controles pendientes o el PR entró en una cola obligatoria, vuelve a consultar con pausas progresivas durante un máximo de diez minutos por ejecución, salvo otra instrucción. Si continúa pendiente, informa del estado y permite reanudar con `$spec-close` y el número del PR. No lo trates como fusionado.
- **Intervención necesaria.** Ante conflictos, borrador, cambios solicitados, aprobación faltante, controles fallidos, restricciones de rama, permisos insuficientes o estado imposible de verificar, conserva el PR y todas las ramas. Indica el impedimento concreto, el enlace y quién debe actuar. No autoapruebes, descartes revisiones, resuelvas conflictos por tu cuenta ni eludas protecciones.
- **Listo.** Si GitHub permite integrar y no hay bloqueos, vuelve a comprobar base, rama y SHA. Fusiona por el PR usando el método del repositorio y el SHA de origen esperado (`expected_head_sha` en el conector). Si se exige cola, usa la vía autorizada de la cola. Si cambió el contenido, vuelve a comprobar el diff y la evidencia. No fuerces la fusión.

## Limpiar después de la fusión

Confirma en GitHub que el PR está fusionado en `dev` y registra los SHA de origen integrado y del resultado. Actualiza `origin/dev` y verifica que contiene el resultado del PR. Un PR cerrado, en cola o con autofusión programada no basta.

1. Con el árbol limpio, cambia a `dev` y actualízala solo por avance rápido desde `origin/dev`. Si la rama local diverge, contiene commits adicionales o el cambio arriesga trabajo, conserva las ramas e informa. No uses reset, stash automático ni borrado de worktrees.
2. El objetivo es conservar únicamente `dev` y `main` en local y en `origin`. Protégelas siempre. Enumera ramas locales y ramas reales del remoto, excluye referencias simbólicas y otros remotos. Revisa cada candidata por separado. Conserva las protegidas, predeterminadas, ajenas, en uso por otro worktree, vinculadas a PR abiertos como origen o destino, o con trabajo pendiente o incierto. Si no puedes verificar una, sigue con las demás que sean seguras.
3. Exige que cada punta esté integrada en `origin/dev` o `origin/main` mediante `git merge-base --is-ancestor`. Para squash o rebase del PR cerrado, acepta también la punta exacta del PR si GitHub confirma su integración y el resultado está en `origin/dev`. No extiendas esa excepción a otras ramas. Si las puntas local y remota difieren, alguna avanzó desde la comprobación o la rama fue reutilizada, conserva ambas y explica la diferencia.
4. Justo antes de borrar, vuelve a confirmar nombre, SHA y ausencia de trabajo activo. Elimina solo la referencia remota comprobada con `git push --force-with-lease=refs/heads/<rama>:<sha> origin :refs/heads/<rama>`. La condición protege frente a cambios concurrentes y se usa solo para esa eliminación. Ante rechazo, conserva la copia local. Si GitHub ya borró la remota, omite ese paso.
5. Para la rama local usa `git branch -d -- <rama>` tras verificar su integración. Si Git rechaza por falta de ascendencia tras squash o rebase, solo para la rama exacta del PR y con las comprobaciones anteriores satisfechas, usa `git update-ref -d refs/heads/<rama> <sha>` como borrado condicionado. Nunca uses borrados masivos ni `git branch -D`.

Actualiza las referencias de seguimiento de ramas de `origin` y contrasta `git branch -vv`, `git ls-remote --heads origin` y `git status -sb`. Informa de los commits, PR y resultado de la fusión, rama actual, ramas eliminadas y conservadas con su motivo. Declara que solo quedan `dev` y `main` únicamente si ambos inventarios lo confirman. No crees otro commit solo para registrar la URL del PR.
