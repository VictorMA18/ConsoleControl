# HU-013: Parametrización de tarifario y reglas operativas

**Jira:** pendiente

**Como** propietario del ciber, **quiero** modificar precios, recargo por mando extra, margen de cortesía y umbrales de alerta, **para** adaptar el sistema a mi negocio sin depender del equipo de desarrollo.

| Campo                     | Valor                  |
| ------------------------- | ---------------------- |
| Estimación                | 5 Story Points         |
| Casos de uso / requisitos | CU-006, RF-04, RN-08   |
| Dependencias técnicas     | HU-005, HU-007, HU-014 |

## Criterios de aceptación (Given-When-Then)

- DADO QUE el propietario está en "Configuración de Tarifas y Reglas",
- CUANDO guarda nuevos valores válidos,
- ENTONCES se aplican a las sesiones que se inicien desde ese momento sin afectar las sesiones en curso (RN-08) y se rechazan valores negativos o incoherentes.

## Decisiones de VN (28/11/2026)

Reemplazan las reglas propuestas en las instrucciones del sprint.

| Regla                       | Decisión                                                               |
| --------------------------- | ---------------------------------------------------------------------- |
| Precio por hora por consola | Editable, mayor que 0; 30 min, 2 h y por minuto salen de la hora (L24) |
| Recargo por mando adicional | Fijo por sesión, editable, 0 o más; inicial S/ 1.00 (L26-L27)          |
| Límite de crédito (HU-011)  | Editable, inicial S/ 5.00                                              |
| Umbral de descuadre         | Editable, inicial S/ 2.00                                              |
| Umbral de limpieza          | Editable, inicial 150 h                                                |
| Umbral de pasta térmica     | Editable, inicial 500 h                                                |
| Aviso previo                | Fijo: 5 minutos                                                        |
| Tolerancia de tiempo fijo   | Fija: 5 minutos                                                        |
| Descuento de grupo          | Fijo                                                                   |
| Gracia y fracción de 15 min | Se eliminan                                                            |
| PIN                         | 3 intentos fallidos y 30 s                                             |

El margen de cortesía del enunciado desaparece: el tiempo libre se cobra por minuto jugado (RN-03, [tarifario](../architecture/tarifario.md)).

## Notas técnicas

- **Datos:** tabla de configuración (clave, valor y columnas de control), incluida en la sincronización. Los precios siguen en `rates`.
- **Lógica:** un único servicio tipado `getSettings()`, con valores por defecto si falta una clave.
- **RN-08:** la sesión ya guarda `rate_snapshot` (precios y recargo) al iniciar; la liquidación y la extensión usan esa copia. No hace falta una columna nueva.
- **PIN:** 4 dígitos; solo se guarda un hash con sal en el almacenamiento seguro. La primera vez se pide crearlo. Evita cambios accidentales o curiosos; no es seguridad fuerte frente a alguien con acceso al teléfono. «Cambiar PIN» con el actual y código de recuperación de 8 caracteres (se muestra una vez, se guarda como hash con sal, «Olvidé mi PIN», se puede regenerar), pedidos por VN (L25-L26). Guía: [`pin-configuracion.md`](../guides/pin-configuracion.md).
- **Pantalla:** secciones Precios (por consola, precio por hora y mando extra editables, con 30 min, 2 h y precio por minuto calculados a la vista), Reglas y PIN; «Guardar cambios» fijo abajo.
