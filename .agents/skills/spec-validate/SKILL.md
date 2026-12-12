---
name: spec-validate
description: Comprobar una implementación de Triply contra sus criterios de aceptación y registrar evidencia o regresiones. Corresponde a la etapa 5 del flujo SDD.
---
# Validar el comportamiento

Lee `CONSTITUTION.md` y `specs/template/README.md` desde la raíz del proyecto. Identifica la carpeta en `specs/` por ID, nombre o rama registrada. Si hay varias candidatas, pide el ID antes de editar. Lee `1.spec.md`, la estrategia y contratos de `2.design.md`, el avance de las tareas y `5.validation.md`. Consulta impedimentos de ejecución cuando afecten la verificación.

1. Deriva los resultados esperados de los criterios antes de examinar las pruebas existentes. Incluye errores, límites y regresiones relevantes. Señala contradicciones entre diseño y requisitos.
2. Comprueba los scripts de `package.json` y los recursos disponibles. Ejecuta los controles pertinentes con pnpm y las verificaciones manuales reproducibles que correspondan. Distingue una falla del producto de una limitación del entorno.
3. Actualiza la tabla de `5.validation.md` por criterio y escenario. Registra comando o procedimiento, resultado observado y conclusión. Identifica la versión o los cambios locales evaluados para que la revisión pueda detectar evidencia desactualizada. Distingue resultados actuales de anteriores y omite datos sensibles.
4. Para cada fallo indica cómo reproducirlo, qué se esperaba y qué ocurrió. Para comprobaciones sin ejecutar explica la causa y el riesgo que queda abierto.

Limita las ediciones a la evidencia de validación. Informa qué pasó, qué falló y qué sigue sin comprobarse. Deja las correcciones y el cierre para sus etapas respectivas.
