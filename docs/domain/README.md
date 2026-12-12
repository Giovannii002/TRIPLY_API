# Dominio de Triply

Triply ayuda a organizar viajes grupales por evento. Permite planificar quién asistirá, qué servicios usará, cuánto falta por cobrar o pagar y quién tiene el efectivo. Esta documentación describe el comportamiento previsto.

- [Reglas de negocio](business-rules.md) reúne las decisiones P-01 a P-35.
- [Flujos operativos](workflows.md) explica cómo se incorporan las personas y se asignan servicios.
- [Flujo financiero](financial-flow.md) muestra cómo conciliar abonos, entregas y caja.
- [Modelo conceptual](data-model.md) y [relaciones](entity-relationship.md) proponen cómo organizar los datos.
- [Plan de implementación](roadmap.md) propone el orden de las siguientes especificaciones.

## Preguntas abiertas

- **Eventos.** Para las altas posteriores se interpreta «evento pendiente» como el único evento activo en preparación. Confirmar si son estados distintos antes de definir el ciclo de vida. La asistencia pendiente corresponde a la persona.
- **Caja.** Definir cómo corregir un cobro directo del administrador después del arqueo y qué hacer si la entrega física de un colaborador difiere del total registrado.
- **Cancelaciones.** Definir cómo queda el saldo si se cancela sin beneficiario para la transferencia.

Estas preguntas afectan a sus módulos respectivos. Se puede comenzar por el catálogo de congregaciones.
