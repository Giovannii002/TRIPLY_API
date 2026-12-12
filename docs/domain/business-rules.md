# Reglas de negocio

Los identificadores enlazan cada decisión con la pregunta original.

## Personas y coordinación

| ID | Decisión |
| --- | --- |
| P-01 | En esta versión el administrador y los colaboradores eligen su identidad en una pantalla inicial con opciones predefinidas, sin inicio de sesión. Se registra quién declara realizar cada operación. |
| P-09 | El contacto se elige del catálogo de personas. Se puede crear la congregación y asignar el contacto después. |
| P-10 | La designación del contacto corresponde a cada combinación de evento y congregación. |
| P-11 | Toda persona debe pertenecer a una congregación. |
| P-16 | Los menores se registran con las mismas reglas que los adultos. |
| P-17 | Los operadores están en el catálogo de personas. Los colaboradores se asignan por evento. |
| P-18 | Al crear el evento se incorporan todas las personas con `is_active = 1`, con asistencia pendiente. |
| P-19 | El contacto debe pertenecer a la congregación que coordina. |
| P-20 | Los colaboradores pueden registrar pagos de cualquier congregación. |
| P-27 | El teléfono es opcional, también para los contactos. Es el único dato de comunicación solicitado para personas. |
| P-28 | Puede haber como máximo un evento activo. Las altas posteriores se vinculan al evento pendiente. |
| P-29 | Un cambio de congregación conserva la afiliación registrada en cada evento existente. La nueva se utiliza en eventos futuros. |
| P-34 | La misma persona puede ser contacto y colaborador del evento. |

## Transporte, hospedaje y proveedores

| ID | Decisión |
| --- | --- |
| P-02 | El evento puede contratar varios autobuses. |
| P-03 | Cada habitación tiene un precio. Los participantes eligen su habitación. Hay una fecha límite común de apartado y otra de liquidación. |
| P-06 | El precio del asiento es uniforme para los pasajeros. |
| P-07 | Pueden asistir menores de edad. |
| P-12 | Se abona a la habitación. Los ocupantes acuerdan el reparto entre ellos y Triply no registra aportaciones individuales al hospedaje. |
| P-24 | Se contrata una cantidad limitada de habitaciones por tipo. |
| P-25 | Los proveedores pertenecen a un catálogo reutilizable entre eventos. |
| P-26 | La tarifa de habitación se expresa por noche. |
| P-33 | Todos los huéspedes comparten las fechas de entrada y salida. |

## Cobros, custodia y correcciones

| ID | Decisión |
| --- | --- |
| P-04 | Una entrega de dinero puede distribuirse entre varios destinos según indique quien paga. |
| P-05 | Se comparan efectivo esperado y físico, y se da seguimiento a los pagos a proveedores. |
| P-08 | Se permiten cancelaciones sin devoluciones. |
| P-13 | Todos los cobros y pagos son en efectivo. |
| P-14 | Hay una caja central. Cada colaborador custodia lo cobrado durante la semana y lo entrega el domingo. |
| P-15 | Se pueden transferir a otra persona el lugar y el dinero acreditado. |
| P-21 | Solo el administrador registra la entrega al recibir el efectivo. |
| P-22 | Un cobro del colaborador puede editarse hasta que su dinero se traspasa al administrador. |
| P-23 | Solo el administrador registra pagos a proveedores. |
| P-30 | Cada entrega comprende todo el efectivo pendiente del colaborador. No se permiten entregas parciales. |
| P-31 | Un cobro directo del administrador se bloquea al quedar incluido en un arqueo. |
| P-32 | Un pago ya entregado se corrige con un ajuste justificado que conserva el registro original. |
| P-35 | La única moneda es el peso mexicano (MXN). |
