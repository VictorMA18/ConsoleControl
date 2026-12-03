# Pendientes conocidos de la 1.0.0

Lo que se sabe que falta o está sin confirmar al 02/12/2026. Cada punto viene de un documento del repositorio, que se cita. Si algo se corrige, se mueve al `CHANGELOG.md`.

## Pruebas manuales sin constancia

HU-005 a HU-010, HU-012 y HU-014 no tienen casillas marcadas en `docs/qa/checklist-sprint-2.md` ni en `checklist-sprint-3.md`. Están completas en código y con pruebas automáticas; falta que VN las pruebe en el local (Parte A de la Fase 4, errores en `docs/qa/errores-local.md`).

## Decisiones abiertas con VN

| Tema                                                                                                 | Dónde                                     |
| ---------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Prioridad MoSCoW de HU-006, HU-007 y HU-010 («Por confirmar»)                                        | `docs/specs/hu-006`, `hu-007`, `hu-010`   |
| Criterio de «Conforme», apertura automática del turno y fondo inicial de caja                        | `docs/specs/hu-007-arqueo.md`             |
| Horas de uso de una sesión con cambio de mando: se suman completas al mando nuevo y nada al averiado | `docs/specs/hu-015-sustitucion-mandos.md` |
| Usar `averiado` en lugar de un estado nuevo `defectuoso`                                             | `docs/specs/hu-012-semaforo-salud.md`     |
| Ubicación del botón del catálogo y límite de 20 resultados con la búsqueda vacía                     | `docs/specs/hu-016-catalogo-juegos.md`    |

## Datos y configuración

- El catálogo de juegos es de ejemplo (semilla en `src/db/seedData.ts`); la interfaz ya no lo marca. Falta cargar el catálogo real del local.
- `.env.example` no se pudo verificar sin valores (el agente no lee archivos `.env*`); VN debe revisarlo a ojo.
- El respaldo en Supabase depende de las variables de entorno del dispositivo; sin ellas la app funciona sin respaldo.

## Verificación y entrega

- El APK final con EAS depende de la cuenta de Expo de VN (T7). Hasta lanzarlo no hay APK de la 1.0.0.
- HU-004 se probó en Expo Go con la sesión de prueba, no en el APK.
- La etiqueta de versión (`v1.0.0-mvp`) no está creada.

## Proceso

- `docs/guides/flujo-git.md` pide 1 aprobación en los PR; GitHub exige 0 en `main` y `develop`.
- Hay ramas locales ya fusionadas sin borrar.
- HU-017 queda fuera del MVP («Won't Have»).
