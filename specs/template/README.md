# Plantilla para una nueva especificación

## Crear la carpeta

Elegir el siguiente número libre en `specs/` y un nombre en inglés y en kebab-case que describa el cambio. Copiar esta carpeta como `specs/NNN-feature-name`; no trabajar directamente sobre la plantilla.

Ejemplo en PowerShell, después de comprobar que el destino no existe:

```powershell
Copy-Item -LiteralPath specs/template -Destination specs/002-feature-name -Recurse
```

Sustituir `NNN`, los títulos, los ejemplos y las instrucciones por contenido concreto. Crear una rama desde `dev` según `CONSTITUTION.md` y registrar su nombre en `1.spec.md`.

## Orden de trabajo

| Paso | Archivo | Resultado esperado |
| --- | --- | --- |
| 1. Especificar | [1.spec.md](1.spec.md) | Problema, alcance, reglas y criterios observables; dudas identificadas. |
| 2. Diseñar | [2.design.md](2.design.md) | Contratos, responsabilidades, datos, errores y estrategia de verificación. |
| 3. Planificar | [3.tasks.md](3.tasks.md) | Tareas pequeñas relacionadas con criterios de aceptación. |
| 4. Implementar | [4.implementation.md](4.implementation.md) | Ejecutar el plan en el código y actualizar el avance de las tareas. |
| 5. Validar | [5.validation.md](5.validation.md) | Evidencia real por criterio, regresiones y limitaciones. |
| 6. Revisar y cerrar | [6.review.md](6.review.md) | Revisión del diff, criterios de terminado y referencia al PR cuando exista. |

## Estados

- `borrador`: se están definiendo requisitos, diseño o tareas.
- `lista`: los criterios son verificables, existen diseño y tareas, y no quedan dudas bloqueantes.
- `en curso`: la implementación comenzó.
- `completada`: los criterios están satisfechos, la evidencia está registrada y la revisión está terminada.

Mantener el estado en `1.spec.md`. Si cambia el comportamiento acordado, actualizar primero la especificación y ajustar diseño, tareas y verificación. No se requiere pedir confirmación en cada paso: resolver las dudas bloqueantes y continuar dentro del alcance autorizado.

## Uso proporcional

Mantener el contenido breve y útil. Marcar secciones que no apliquen con una razón. No inventar requisitos para llenar la plantilla ni duplicar evidencia entre documentos. Para correcciones pequeñas se puede condensar el contenido según `CONSTITUTION.md`, conservando problema, resultado esperado y verificación.
