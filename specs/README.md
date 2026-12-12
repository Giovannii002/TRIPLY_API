# Especificaciones

Cada cambio de comportamiento tiene una carpeta con nombre en inglés y en kebab-case, `NNN-feature-name`, por ejemplo `001-technical-foundation`. Elegir el siguiente número libre y copiar la carpeta [template/](template/README.md). Su guía describe el orden de trabajo y cómo abrir una nueva especificación.

- `1.spec.md`: problema, alcance, reglas y criterios de aceptación. Es la referencia del comportamiento esperado.
- `2.design.md`: contratos y decisiones técnicas necesarias para implementarlo.
- `3.tasks.md`: plan de tareas y seguimiento de la implementación, vinculados a los criterios.
- `4.implementation.md`: pasos de ejecución del plan e impedimentos.
- `5.validation.md`: evidencia de validación, resultados y limitaciones.
- `6.review.md`: revisión final, cierre y entrega.

Mantener estos archivos junto al código y actualizarlos en el mismo PR. No sustituirlos por un historial de conversaciones ni duplicar su contenido en otros documentos. Para un cambio pequeño, mantener las secciones breves y marcar lo que no aplique con una razón.

El flujo y los criterios de calidad están en [CONSTITUTION.md](../CONSTITUTION.md).

La inicialización de Express precede a la adopción de SDD. No tiene una especificación retroactiva; el proceso se aplica a los siguientes cambios.
