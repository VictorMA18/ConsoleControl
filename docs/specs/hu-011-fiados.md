# HU-011: Gestión de cuentas por cobrar (fiados)

**Jira:** pendiente

**Como** administrador del ciber, **quiero** registrar y liquidar deudas de clientes identificados por nombre o apodo, **para** controlar los créditos otorgados sin perder el rastro del dinero.

| Campo                     | Valor                                 |
| ------------------------- | ------------------------------------- |
| Estimación                | 5 Story Points                        |
| Casos de uso / requisitos | CU-005, RF-07, RN-07                  |
| Dependencias técnicas     | HU-006 (el fiado como método de pago) |

## Criterios de aceptación (Given-When-Then)

**Escenario 1. Amortización**

- DADO QUE un cliente tiene saldo pendiente,
- CUANDO el administrador registra un pago parcial o total con su método,
- ENTONCES el saldo se actualiza de inmediato y el ingreso se refleja en el arqueo del día.

**Escenario 2. Límite de crédito**

- DADO QUE el saldo acumulado de un cliente supera el umbral configurado,
- CUANDO se intenta abrir una nueva sesión fiada,
- ENTONCES el sistema restringe la operación (RN-07).

## Notas técnicas

- **Datos:** tablas `customers` (nombre o apodo, único sin distinguir mayúsculas ni tildes) y `customer_payments` (abonos), y `payments.customer_id`. El saldo no se guarda: es el total fiado menos el total abonado.
- **Fiados anteriores:** los que tienen nombre se vinculan a su cliente al abrir la app; los que no tienen nombre quedan sin cliente.
- **Cliente obligatorio:** desde esta historia, cobrar con `fiado` exige elegir o crear al cliente.
- **Límite de crédito:** S/ 5.00 (decisión de VN), leído de la configuración. Se aplica al cobrar con `fiado`: se rechaza si el saldo más el nuevo fiado supera el límite.
- **Arqueo:** un abono entra en el turno abierto por su método y se suma a sus ingresos. Nunca en un turno cerrado (RN-05): si no hay uno abierto, se abre.
- **Total del turno:** es lo que entró; el fiado se muestra aparte y no suma.
