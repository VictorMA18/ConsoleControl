# HU-015: Sustitución de mandos en sesión activa

**Jira:** pendiente

**Como** administrador del ciber, **quiero** reemplazar un mando averiado durante una sesión sin reiniciarla, **para** no perjudicar el tiempo de juego del cliente.

| Campo                     | Valor                        |
| ------------------------- | ---------------------------- |
| Estimación                | 3 Story Points               |
| Casos de uso / requisitos | CU-004, RF-12                |
| Dependencias técnicas     | HU-012 (estado «defectuoso») |

## Criterios de aceptación (Given-When-Then)

- DADO QUE un mando falla durante una sesión activa,
- CUANDO el administrador lo desasigna y asigna otro operativo,
- ENTONCES la sesión continúa sin reiniciarse, el mando defectuoso queda marcado y el evento se registra.

## Notas técnicas

- **Estado «defectuoso»:** en el código es `averiado` (HU-012).
- **Mandos asignados:** hay una sola sesión abierta por consola, así que los mandos de esa consola en `en_uso` son los de la sesión.
- **Datos:** tabla `session_events` (migración 0012): sesión, tipo `sustitucion_mando`, mando anterior, mando nuevo y fecha.
- **Lógica:** `replaceController(sessionId, oldControllerId, newControllerId)` (`src/services/controllerService.ts`) exige sesión activa, mando anterior asignado y mando nuevo operativo, libre y de la misma consola. Todo en una transacción; la sesión no se modifica.
- **Interfaz:** bloque «Mandos» en la pantalla de la sesión activa, con «Cambiar mando» y una confirmación.
- Por confirmar con VN: las horas de uso (HU-012) de una sesión con cambio se suman completas al mando nuevo al cobrar y nada al averiado.
