# HU-003: Tarificación escalonada por mandos

**Jira:** TW-37

**Como** administrador del ciber, **quiero** que el sistema calcule la tarifa según el tiempo y los mandos asignados, **para** cobrar de forma justa sin cálculos mentales.

| Campo                     | Valor                                                           |
| ------------------------- | --------------------------------------------------------------- |
| Prioridad MoSCoW          | Must Have                                                       |
| Estimación                | 3 Story Points (complejidad baja)                               |
| Casos de uso / requisitos | CU-001, RF-04, RN-01                                            |
| Dependencias técnicas     | HU-001; tarifas base por tipo de consola cargadas por defecto   |
| Interesados               | INT-01 Propietario / Administrador, INT-04 Clientes / Jugadores |
| Boceto                    | Diálogo de configuración rápida con total estimado (Anexo C)    |

## Criterios de aceptación (Given-When-Then)

### Escenario 1. Recargo por mando adicional

- DADO QUE una sesión tiene más de un mando asignado,
- CUANDO el sistema calcula la tarifa,
- ENTONCES suma el recargo por cada mando extra a partir del segundo jugador (RN-01).

### Escenario 2. Tiempo fijo

- DADO QUE se eligió una modalidad de tiempo fijo,
- CUANDO se calcula el monto,
- ENTONCES coincide con el tarifario vigente para ese tipo de consola.

## Tareas técnicas del Sprint 1

TW-12 (tarifas base y regla de recargo), TW-13 (motor de tarificación), TW-14 (total estimado en el diálogo).

## Cambio de regla (HU-013, 28/11/2026)

Pedido de VN tras probar HU-013 (L24-L27 del ODD del Sprint 4). El tiempo ya no se cobra por bloques del tarifario: sale del precio por hora (hora × minutos ÷ 60, redondeado hacia arriba a S/ 0.10). El recargo por mando extra es un monto fijo por sesión, S/ 1.00 en todas las consolas, con el descuento de grupo desde el 4.º mando. Cambian los montos de 2 h (PS5 19.00 → 20.00) y los de varios mandos. Detalle en [`tarifario.md`](../architecture/tarifario.md).
