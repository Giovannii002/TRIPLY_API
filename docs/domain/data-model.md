# Modelo conceptual propuesto

Estos nombres orientan el diseño. Cada especificación definirá tablas, claves, restricciones y contratos HTTP antes de implementarlos.

| Concepto | Datos y responsabilidad |
| --- | --- |
| `congregations` | Catálogo de congregaciones. El contacto se asigna en el contexto de cada evento. |
| `people` | Nombre, apellidos paterno y materno, sexo, fecha de nacimiento, teléfono opcional, congregación actual e indicador `is_active`. |
| `events`, `event_dates` | Nombre, inicio de preparativos, estado y uno o más días del evento. |
| `event_congregations` | Congregación incluida en el evento y contacto opcional de esa congregación. |
| `event_participants` | Persona, evento, afiliación histórica, asistencia y decisión de transporte. Una participación por persona y evento. |
| `event_operators` | Persona, evento y función de administrador o colaborador. La atribución de operaciones usa esta relación. |
| `suppliers` | Proveedores reutilizables. Los importes contratados pertenecen al evento. |
| `bus_contracts`, `buses`, `seats`, `seat_assignments` | Contratación, unidades, distribución física y titular de cada asiento. Separar la obligación de pago de la elección posterior del asiento. |
| `hotel_contracts`, `room_types`, `rooms`, `room_assignments` | Estancia, fechas límite, tarifa, cupo contratado por tipo, capacidad y ocupantes. |
| `payments`, `payment_allocations` | Efectivo recibido, operador y distribución entre obligaciones individuales de transporte o habitaciones. |
| `cash_handovers`, `cash_reconciliations` | Entrega completa por colaborador, cobros incluidos, arqueo, saldo esperado, conteo y diferencia. |
| `supplier_payments` | Pago del administrador aplicado a un contrato del evento. |
| `payment_adjustments`, `transfers` | Corrección justificada de un cobro o cambio de beneficiario del crédito y lugar, según corresponda. |
| `tasks`, `reminders` | Seguimiento de pendientes por evento. |
