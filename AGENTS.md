# Instrucciones para agentes

## Contexto

API personal y de portafolio con Node.js, Express, JavaScript con módulos ES y pnpm. Leer `CONSTITUTION.md` antes de cambiar el proyecto. Las especificaciones están en `specs/`.

## Modos de Codex en Triply

Al iniciar la sesión, aplica por defecto cada habilidad habilitada en `.codex/config.toml`. Si aún no aparece en el catálogo de la sesión, lee su copia local. Omite cualquier modo desactivado en la configuración o por el usuario.

- `ponytail@triply` usa `plugins/ponytail/skills/ponytail/SKILL.md` en nivel `full` para resolver el alcance completo con el cambio más simple.
- `caveman@triply` usa `plugins/caveman/skills/caveman/SKILL.md` en modo estándar para responder con brevedad en el idioma del usuario.

Mantén completos los documentos SDD, las pruebas, la evidencia y las advertencias de riesgo.

## Forma de trabajar

- Seguir el flujo SDD: especificación, diseño, tareas, implementación, validación y revisión. Usar las plantillas y el orden de `specs/template/README.md` sin convertirlos en trámites innecesarios.
- Antes de modificar comportamiento, identificar la especificación aplicable o redactarla. No inventar reglas de negocio, contratos, autenticación ni modelos de datos.
- Si falta información bloqueante, preguntar y continuar solo con trabajo independiente. Las decisiones confirmadas en la conversación deben quedar documentadas.
- No interpretar estas instrucciones como una obligación de pedir aprobación en cada etapa. Continuar el trabajo autorizado y resolver decisiones técnicas rutinarias con criterio.
- Aplicar SOLID de manera proporcional según `CONSTITUTION.md`. No introducir capas, interfaces, clases o dependencias sin una necesidad concreta.
- Respetar el alcance. No hacer limpieza o refactorizaciones ajenas. Conservar los cambios locales del usuario.
- Usar pnpm y módulos ES. Mantener el lockfile actualizado al cambiar dependencias.
- No hacer commits, push, merges ni publicaciones sin una solicitud que los autorice.

## Anti Slop y validación

- Entregar código que se pueda explicar, con nombres claros y responsabilidades delimitadas.
- Evitar abstracciones especulativas, código muerto, comentarios obvios, placeholders y documentación duplicada.
- No silenciar errores para aparentar éxito ni exponer secretos o detalles internos en respuestas HTTP.
- Verificar el comportamiento relevante y revisar el diff. Añadir pruebas que comprueben requisitos y regresiones, no que copien la implementación.
- Usar solo comandos de verificación existentes. Si falta una herramienta, indicar la limitación o incorporarla cuando el alcance lo justifique.
- Actualizar el estado y la evidencia de la especificación. Informar qué cambió, cómo se verificó y qué queda pendiente sin afirmar resultados no obtenidos.
