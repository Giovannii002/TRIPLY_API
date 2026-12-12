---
name: spec-new
description: Preparar o actualizar una especificación de Triply desde una idea o un cambio de requisitos. Cubre las etapas 1 a 3 del flujo SDD.
---
# Preparar el trabajo

Lee `CONSTITUTION.md`, `specs/README.md` y `specs/template/README.md`. Examina el código afectado y busca una especificación previa. Si el usuario quiere ajustar una existente, conserva su ID, decisiones vigentes y avance comprobado.

Para una nueva, revisa la rama y los cambios locales. Sigue la convención de ramas desde `dev` sin arrastrar trabajo ajeno. Si el cambio de rama puede afectar trabajo local, conserva el árbol y señala el impedimento. Copia la plantilla al siguiente ID libre, comprueba que el destino no exista y personaliza los encabezados. Registra únicamente la rama real de la funcionalidad.

1. En `1.spec.md`, define problema, límites, reglas confirmadas y criterios observables con IDs estables. Pregunta por decisiones que cambien el comportamiento, los contratos o los datos y que el proyecto no resuelva. Avanza en lo independiente y documenta las respuestas.
2. En `2.design.md`, concreta las responsabilidades, contratos, datos, errores y verificaciones aplicables. Distingue propuestas de decisiones confirmadas.
3. En `3.tasks.md`, ordena tareas por dependencia. Vincula cada tarea con sus criterios y forma de comprobación. Comprueba que todos los criterios tengan cobertura.

Si cambian requisitos, identifica tareas que deban reabrirse y evidencia que haya perdido vigencia. Conserva el historial útil. Usa `borrador` mientras falten definiciones bloqueantes y `lista` cuando se cumpla la guía. Conserva `en curso` si la implementación ya empezó y el plan actualizado es ejecutable.

Entrega ruta, estado, decisiones y dudas pendientes. Termina antes de implementar o ejecutar otra etapa.
