# Relaciones principales propuestas

El diagrama muestra las relaciones de coordinación, servicios y caja. Los vínculos de detalle se definirán en cada especificación.

```mermaid
erDiagram
    CONGREGATIONS ||--o{ PEOPLE : agrupa
    EVENTS ||--|{ EVENT_DATES : incluye
    EVENTS ||--o{ EVENT_CONGREGATIONS : coordina
    CONGREGATIONS ||--o{ EVENT_CONGREGATIONS : participa
    PEOPLE o|--o{ EVENT_CONGREGATIONS : representa
    EVENT_CONGREGATIONS ||--o{ EVENT_PARTICIPANTS : conserva_afiliacion
    PEOPLE ||--o{ EVENT_PARTICIPANTS : asiste
    EVENTS ||--o{ EVENT_OPERATORS : asigna
    PEOPLE ||--o{ EVENT_OPERATORS : opera
    EVENTS ||--o{ BUS_CONTRACTS : contrata
    SUPPLIERS ||--o{ BUS_CONTRACTS : ofrece
    BUS_CONTRACTS ||--|{ BUSES : incluye
    BUSES ||--|{ SEATS : contiene
    SEATS ||--o{ SEAT_ASSIGNMENTS : historial
    EVENT_PARTICIPANTS ||--o{ SEAT_ASSIGNMENTS : ocupa
    EVENTS ||--o{ HOTEL_CONTRACTS : contrata
    SUPPLIERS ||--o{ HOTEL_CONTRACTS : ofrece
    HOTEL_CONTRACTS ||--o{ ROOMS : reserva
    ROOM_TYPES ||--o{ ROOMS : clasifica
    ROOMS ||--o{ ROOM_ASSIGNMENTS : aloja
    EVENT_PARTICIPANTS ||--o{ ROOM_ASSIGNMENTS : ocupa
    EVENT_OPERATORS ||--o{ PAYMENTS : registra
    PAYMENTS ||--|{ PAYMENT_ALLOCATIONS : distribuye
    CASH_HANDOVERS o|--|{ PAYMENTS : agrupa
    PAYMENTS ||--o{ PAYMENT_ADJUSTMENTS : conserva
    EVENTS ||--o{ CASH_RECONCILIATIONS : concilia
    EVENTS ||--o{ SUPPLIER_PAYMENTS : paga
    SUPPLIERS ||--o{ SUPPLIER_PAYMENTS : recibe
```

Cada aplicación de pago tendrá un único destino dentro del evento, un pasajero para transporte o una habitación para hospedaje. El historial de un asiento admite distintos titulares sucesivos con una sola asignación vigente.
