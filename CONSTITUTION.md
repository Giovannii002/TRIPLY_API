# Guía de trabajo

TRIPLY API es un proyecto personal y de portafolio. Buscamos decisiones explicables, código mantenible y evidencia de que el comportamiento funciona. Usamos Spec-Driven Development (SDD).

## Convención de nombres

Todos los archivos y carpetas del proyecto deben tener nombres en inglés, incluidas las especificaciones y las migraciones. Usar también el inglés para los segmentos y parámetros de las rutas HTTP, por ejemplo `/trips/:tripId`. Esta regla permite mantener en español la documentación y los mensajes de la API.

## Flujo SDD

1. **Especificar:** copiar `specs/template/` a `specs/NNN-feature-name/` según su guía y completar `1.spec.md`. Describir el problema, el alcance, las reglas y criterios de aceptación observables. Registrar las dudas sin inventar requisitos.
2. **Diseñar:** completar `2.design.md` con contratos HTTP, validaciones, errores, datos, riesgos y decisiones. Elegir la solución más simple que satisfaga la especificación.
3. **Planificar:** dividir el trabajo en `3.tasks.md`, con tareas pequeñas ligadas a criterios de aceptación y su forma de verificación.
4. **Implementar:** seguir `4.implementation.md`, desarrollar solo el alcance acordado y actualizar los documentos si cambia una decisión. Resolver las dudas que afecten contratos, seguridad o datos antes de implementar la parte dependiente.
5. **Validar:** comprobar los criterios de aceptación, los casos de error y las regresiones relevantes. Registrar comandos, resultados y limitaciones reales en `5.validation.md`.
6. **Revisar:** completar `6.review.md` y abrir un PR hacia `dev` con el problema, el comportamiento resultante, la especificación y la evidencia de validación cuando se autorice la publicación. Revisar el diff antes de integrar.

Los estados de una especificación son `borrador`, `lista`, `en curso` y `completada`. Una especificación está lista cuando sus criterios se pueden verificar, tiene un diseño y tareas, y no quedan dudas bloqueantes. Marcarla completada solo después de verificar los criterios y registrar la evidencia. La conversación puede resolver decisiones; trasladarlas a los documentos para conservarlas.

Una funcionalidad o cambio de comportamiento requiere especificación. Una corrección pequeña puede usar una especificación breve con el fallo, el resultado esperado y su verificación. Cambios de formato o documentación sin efecto en el comportamiento pueden describirse directamente en el PR. No generar documentos repetidos para completar un trámite.

## Ramas y cambios

- `main`: versiones estables y verificadas.
- `dev`: integración del trabajo.
- Crear ramas desde `dev`: `feat/nombre`, `fix/nombre`, `docs/nombre` o `chore/nombre`.
- Integrar funcionalidades en `dev` mediante PR; promover versiones estables de `dev` a `main` mediante PR.
- Usar commits pequeños con intención clara: `feat:`, `fix:`, `docs:`, `refactor:`, `test:` o `chore:`.
- No mezclar una funcionalidad con refactorizaciones ajenas. No incluir secretos, archivos `.env`, dependencias instaladas ni datos personales.
- Conservar cambios locales existentes. No publicar, hacer push ni crear commits automáticamente sin que se haya solicitado.

## Arquitectura y SOLID

Organizar por funcionalidad cuando aparezcan funcionalidades de negocio. Mantener `app.js` para componer Express y `server.js` para arrancar el proceso. La base actual no necesita capas vacías.

- **Responsabilidad única:** los handlers traducen HTTP; los casos de uso resuelven reglas de negocio; los adaptadores acceden a servicios o persistencia. Separarlos cuando exista esa responsabilidad.
- **Abierto/cerrado:** introducir puntos de extensión cuando existan variantes concretas. No construir un sistema de plugins para necesidades hipotéticas.
- **Sustitución de Liskov:** los adaptadores intercambiables respetan el mismo contrato, incluidos errores y efectos. Verificarlo cuando haya más de una implementación.
- **Segregación de interfaces:** exponer dependencias pequeñas, centradas en lo que necesita cada consumidor. En JavaScript se pueden expresar con funciones, objetos pequeños y JSDoc cuando aporte claridad.
- **Inversión de dependencias:** las reglas de negocio no dependen de `req`, `res`, Express ni del cliente de base de datos. Pasar las dependencias externas al construir el caso de uso; no hace falta un contenedor de inyección.

Preferir composición y funciones claras. SOLID orienta decisiones; no exige clases, repositorios para cada entidad ni una cantidad fija de capas. Registrar las decisiones arquitectónicas relevantes en el diseño; crear un ADR solo si afectan varias funcionalidades o implican un coste importante de cambio.

## Calidad y Anti Slop

Anti Slop significa entregar cambios intencionales, comprensibles y comprobados, también cuando se usa asistencia de IA.

- Cada cambio debe responder a un requisito o problema identificable.
- No añadir abstracciones, dependencias, configuración o extensiones para un futuro supuesto.
- Usar nombres del dominio. Evitar utilidades genéricas y archivos grandes que mezclen responsabilidades.
- Escribir comentarios que expliquen decisiones o restricciones; evitar narrar el código.
- Eliminar código muerto, bloques comentados, placeholders y duplicación accidental. No dejar `TODO` sin contexto y trabajo pendiente identificable.
- Validar datos en los límites de confianza. Definir errores HTTP consistentes y no exponer detalles internos ni secretos.
- Mantener documentación y ejemplos alineados con el comportamiento real. No inventar métricas, pruebas realizadas o capacidades del proyecto.
- Evaluar dependencias por su necesidad, mantenimiento y coste. Usar pnpm y conservar `pnpm-lock.yaml`; no mezclar gestores.
- Revisar código generado con el mismo criterio que el escrito manualmente. Poder explicar por qué existe cada parte del cambio.

## Pruebas y verificación

Priorizar pruebas de comportamiento: reglas de negocio, contratos HTTP, validaciones y errores. Incluir persistencia o servicios externos en pruebas de integración cuando se incorporen. Usar dobles solo en límites externos y evitar pruebas que repitan la implementación.

Un cambio de comportamiento debe tener evidencia proporcional a su riesgo. Automatizar los casos de negocio y regresiones relevantes; para documentación o ajustes triviales basta una revisión. No exigir un porcentaje de cobertura arbitrario.

Usar `pnpm test` para las pruebas automatizadas, `pnpm dev` para desarrollo y `pnpm start` para producción. Validar el esquema con `pnpm exec prisma validate` y comprobar la conexión configurada con `pnpm db:check`. Nunca presentar un control pendiente como ejecutado.

## Criterio de terminado

- El comportamiento cumple los criterios de aceptación y el alcance del cambio es claro.
- Contratos, errores y documentación reflejan la implementación.
- Las verificaciones relevantes pasan y su evidencia está registrada.
- No se incluyen secretos, código sobrante ni cambios ajenos.
- Las limitaciones y tareas pendientes están identificadas.
- El PR permite a otra persona entender el problema, la solución y cómo se validó.
