# Plan de implementación propuesto

Los números posteriores a la 002 son orientativos. Cada etapa seguirá el [flujo SDD](../../specs/README.md) e incluirá las migraciones, endpoints y pruebas que correspondan.

| Orden sugerido | Funcionalidad | Resultado esperado |
| --- | --- | --- |
| 003 | Congregaciones | Crear el catálogo antes de registrar personas. |
| 004 | Personas | Mantener afiliación obligatoria, datos personales y estado activo. |
| 005 | Proveedores | Reutilizar proveedores entre eventos. |
| 006 | Eventos y participación inicial | Registrar días, garantizar un único evento activo, asociar congregaciones e incorporar personas al crear el evento y en altas posteriores. |
| 007–009 | Operadores, contactos y asistencia | Identificar al operador y gestionar coordinación y decisiones de viaje. |
| 010–011 | Transporte y hospedaje | Registrar contratos, inventarios, precios, plazos y obligaciones de pago. |
| 012–014 | Cobros y asignaciones | Distribuir abonos, habilitar asientos liquidados y gestionar ocupación por habitación. |
| 015–017 | Entregas, proveedores y caja | Registrar entregas completas, pagos a proveedores, arqueos, bloqueos y ajustes. |
| 018 | Cancelaciones y transferencias | Conservar historial de lugares y créditos transferidos. |
| 019–020 | Seguimiento e informes | Consultar vencimientos, tareas y saldos por evento. |

Antes de habilitar cobros reales se deberán comprobar conjuntamente las reglas de entrega, bloqueo y ajuste.
