# Flujo financiero en MXN

## Diferenciar cobro, entrega y transferencia

Una colaboradora recibe $3,000 y aplica $1,000 al autobús de Ana, $1,000 al de Luis y $1,000 a su habitación. Es un solo cobro con tres aplicaciones. El hotel recibe un abono colectivo sin identificar qué proporción aportó cada ocupante.

Cuando el administrador recibe los $3,000 el domingo, registra la entrega completa. Disminuye el dinero bajo custodia de la colaboradora y aumenta el de caja por el mismo importe. La recaudación acumulada permanece igual. Una transferencia de lugar y crédito entre participantes tampoco cambia el efectivo.

## Ejemplo de arqueo

| Operación | Caja esperada | En custodia | Total en poder del equipo |
| --- | ---: | ---: | ---: |
| Inicio | $0 | $0 | $0 |
| Cobro de la colaboradora | $0 | $3,000 | $3,000 |
| Cobro directo del administrador | $500 | $3,000 | $3,500 |
| Entrega completa del domingo | $3,500 | $0 | $3,500 |
| Pago al proveedor | $2,500 | $0 | $2,500 |

Si el administrador cuenta $2,450, la diferencia es $2,450 − $2,500 = −$50. Registrar la diferencia permite investigarla sin cambiar el importe de los abonos.

## Controles propuestos para la implementación

- Exigir que la suma de las aplicaciones coincida con el cobro. Guardarlas juntas en una transacción.
- Asociar cada entrega con todos los cobros pendientes del colaborador. Evitar que el mismo cobro se entregue dos veces.
- Permitir editar los cobros hasta su entrega o, para cobros directos del administrador, hasta su arqueo. Conservar el historial de modificaciones.
- En un ajuste posterior a la entrega, guardar importe, motivo, operador y vínculo al original. Distinguir una redistribución entre destinos de una corrección que afecta al saldo de caja.
