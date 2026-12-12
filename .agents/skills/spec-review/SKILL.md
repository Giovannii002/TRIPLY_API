---
name: spec-review
description: Revisar críticamente el diff, la evidencia y los criterios de terminado de una especificación de Triply y decidir su cierre en la etapa 6 del flujo SDD.
---
# Revisar y cerrar

Lee `CONSTITUTION.md` y `specs/template/README.md` desde la raíz del proyecto. Identifica la carpeta en `specs/` por ID, nombre o rama registrada. Si hay varias candidatas, pide el ID antes de editar. Lee los archivos 1 a 6. Determina la base real del cambio y contrasta la rama con su punto de separación de `dev` cuando corresponda. Incluye commits, cambios preparados, cambios sin preparar y archivos nuevos pertinentes. Si no puedes delimitar el cambio, documenta la limitación.

1. Contrasta cada criterio y contrato con el código y las pruebas. Busca fallos concretos, regresiones, exposición de datos, cambios ajenos y complejidad innecesaria según SOLID y Anti Slop.
2. Verifica que las tareas estén resueltas y que la evidencia de `5.validation.md` cubra la implementación actual. Si un cambio posterior afecta un resultado, identifica qué caso requiere repetir la validación.
3. En `6.review.md`, marca solo puntos comprobados. Ordena los hallazgos por gravedad e incluye ubicación, escenario, impacto y criterio afectado cuando corresponda. Distingue bloqueos de mejoras opcionales. Enlaza el PR si existe.
4. Cambia `1.spec.md` a `completada` únicamente con los criterios de terminado satisfechos, evidencia vigente y revisión concluida. Si quedan bloqueos, indica el trabajo necesario y mantén abierta la especificación. Si una revisión posterior invalida un cierre, documenta el motivo y devuelve el trabajo a la etapa correspondiente.

Entrega hallazgos y conclusión, incluidos los riesgos pendientes. Limita los cambios al registro de revisión y estado. El cierre documental no autoriza publicar ni integrar cambios.
