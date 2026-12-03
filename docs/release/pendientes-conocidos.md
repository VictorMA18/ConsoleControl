# Pendientes conocidos de la 1.0.0

Lo que se sabe que falta o está sin confirmar al 02/12/2026; VN cerró los pendientes el mismo día (ver «Cierre»). Cada punto viene de un documento del repositorio, que se cita. Si algo se corrige, se mueve al `CHANGELOG.md`.

## Pruebas manuales sin constancia

Las casillas de `docs/qa/checklist-sprint-2.md` y `checklist-sprint-3.md` fueron marcadas por VN el 02/12/2026. Los errores que aparezcan en el local se registran en `docs/qa/errores-local.md`.

## Decisiones aprobadas por VN

| Tema                                                                                                 | Dónde                                     |
| ---------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Prioridad MoSCoW de HU-006, HU-007 y HU-010 («Por confirmar»)                                        | `docs/specs/hu-006`, `hu-007`, `hu-010`   |
| Criterio de «Conforme», apertura automática del turno y fondo inicial de caja                        | `docs/specs/hu-007-arqueo.md`             |
| Horas de uso de una sesión con cambio de mando: se suman completas al mando nuevo y nada al averiado | `docs/specs/hu-015-sustitucion-mandos.md` |
| Usar `averiado` en lugar de un estado nuevo `defectuoso`                                             | `docs/specs/hu-012-semaforo-salud.md`     |
| Ubicación del botón del catálogo y límite de 20 resultados con la búsqueda vacía                     | `docs/specs/hu-016-catalogo-juegos.md`    |

## Datos y configuración

- El catálogo de juegos es de ejemplo (semilla en `src/db/seedData.ts`); la interfaz ya no lo marca. Falta cargar el catálogo real del local.
- `.env.example`: VN lo revisó y lo aprobó.
- El respaldo en Supabase depende de las variables de entorno del dispositivo; sin ellas la app funciona sin respaldo.

## Verificación y entrega

- APK final 1.0.0: build `8cd513bb`, instalado y confirmado por VN. Se borra de Expo el 16/12/2026; hay que descargarlo antes.
- HU-004 se probó en Expo Go con la sesión de prueba, no en el APK.
- La etiqueta de versión (`v1.0.0-mvp`) la crea VN al publicar el release (hoy en borrador).

## Proceso

- `docs/guides/flujo-git.md` pide 1 aprobación en los PR; GitHub exige 0 en `main` y `develop`.
- Hay ramas locales ya fusionadas sin borrar.
- HU-017 queda fuera del MVP («Won't Have»).

## Cierre

VN aprobó el 02/12/2026 las decisiones de la tabla anterior tal como están en las especificaciones, marcó las listas de entrega y de pruebas, y revisó este documento. La entrega queda cerrada.
