# Estado del MVP

| Campo    | Valor                                                                  |
| -------- | ---------------------------------------------------------------------- |
| Fecha    | 02/12/2026                                                             |
| Base     | `develop` en 79df323 (mismo contenido que `main`, que está en b0052fa) |
| Tarea    | T1 de la Fase 4 (`odd/tasks/fase-4.md`)                                |
| Fuente   | Ramas, PR, `git log`, `__tests__/` y `docs/qa/` del repositorio        |
| Excluida | HU-017 («Won't Have»)                                                  |

Todo lo de esta página se comprobó en el repositorio. Lo que no se pudo comprobar dice «Por confirmar».

## Historias

«Pruebas automáticas» lista los archivos de `__tests__/` que nombran la historia. «Checklist manual» dice lo que está registrado, no lo que se supone.

| Historia | Descripción                               | Puntos | En `develop` | Pruebas automáticas                                                                                              | Checklist manual                                                 | Observaciones                                                        |
| -------- | ----------------------------------------- | ------ | ------------ | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------- |
| HU-001   | Apertura de sesión de juego (Must)        | 5      | Sí           | `qa/hu-001-inicio-sesion`, `qa/flujo-sesion`                                                                     | CP-001 a CP-003: Aprobó el 18/11/2026 (`registro-resultados.md`) | Completa. Antes del Sprint 4.                                        |
| HU-002   | Cronómetro persistente (Must)             | 8      | Sí           | `qa/hu-002-cronometro`                                                                                           | CP-004 a CP-006: Aprobó el 18/11/2026                            | Completa.                                                            |
| HU-003   | Tarificación escalonada por mandos (Must) | 3      | Sí           | `qa/hu-003-tarifas`                                                                                              | CP-007 y CP-008: Aprobó el 18/11/2026                            | Completa.                                                            |
| HU-004   | Alerta preventiva de vencimiento (Must)   | 3      | Sí           | `qa/hu-004-alertas`                                                                                              | CP-009 y CP-010: Aprobó el 18/11/2026                            | Completa. Se probó en Expo Go con la sesión de prueba, no en el APK. |
| HU-005   | Cierre de sesión y liquidación (Must)     | 5      | Sí           | `services/settlement`                                                                                            | `checklist-sprint-2.md`: 34 casillas, 0 marcadas                 | Completa en código. Falta la constancia de la prueba manual.         |
| HU-006   | Registro multimodal de cobro              | 5      | Sí           | `schemas/payment`                                                                                                | `checklist-sprint-2.md`: sin marcar                              | Prioridad MoSCoW: «Por confirmar» en la ficha.                       |
| HU-007   | Arqueo y conciliación diaria              | 8      | Sí           | `services/balance`                                                                                               | `checklist-sprint-2.md`: sin marcar                              | Prioridad «Por confirmar» en la ficha. Decisiones abiertas en S11.   |
| HU-008   | Sincronización con la nube (Must)         | 8      | Sí           | `sync/syncEngine`                                                                                                | `checklist-sprint-3.md`: 20 casillas, 0 marcadas                 | Completa en código. Avisos de Supabase conocidos (S11).              |
| HU-009   | Extensión dinámica de tiempo (Should)     | 3      | Sí           | `services/extendSession`, `services/sessionAlerts`                                                               | `checklist-sprint-3.md`: sin marcar                              |                                                                      |
| HU-010   | Cálculo de vuelto en efectivo             | 2      | Sí           | `services/change`                                                                                                | `checklist-sprint-2.md`: sin marcar                              | Prioridad «Por confirmar» en la ficha.                               |
| HU-011   | Fiados                                    | 5      | Sí           | `services/credit`, `db/customers`, `app/fiados`, `services/balance`                                              | `checklist-HU-011.md`: 8 de 8 marcadas                           | Completa.                                                            |
| HU-012   | Semáforo de salud (Should)                | 5      | Sí           | `services/health`                                                                                                | `checklist-sprint-3.md`: sin marcar                              |                                                                      |
| HU-013   | Parametrización de tarifario y reglas     | 5      | Sí           | 14 archivos (entre ellos `app/configuracion`, `services/pin`, `services/tariff`, `db/settings`, `db/migrations`) | `checklist-HU-013.md`: 15 de 15 marcadas                         | Completa.                                                            |
| HU-014   | Alerta de mantenimiento (Could)           | 3      | Sí           | `services/maintenanceAlerts`, `app/index`                                                                        | `checklist-sprint-3.md`: sin marcar                              |                                                                      |
| HU-015   | Sustitución de mandos en sesión activa    | 3      | Sí           | `db/replaceController`, `app/cobro`                                                                              | `checklist-HU-015.md`: 4 de 4 marcadas                           | Decisión abierta: horas de uso con cambio de mando.                  |
| HU-016   | Catálogo rápido de juegos                 | 3      | Sí           | `schemas/game`, `db/catalog`, `services/gameSearch`, `app/catalogo`, `sync/syncTables`                           | `checklist-HU-016.md`: 7 de 7 marcadas                           | Completa.                                                            |

**Must Have (HU-001 a HU-008).** Las ocho están en `develop` con pruebas automáticas. HU-001 a HU-004 tienen además la prueba manual aprobada (18/11). HU-005 a HU-008 **no tienen checklist manual registrado**: es lo que VN debe cubrir en el local.

**Total.** 16 historias, 75 puntos, todas en `develop`. Ninguna ausente ni parcial en el código.

## Pull requests abiertos hacia `develop`

`gh pr list --base develop --state open`: ninguno.

## Puerta de calidad en un checkout limpio de `develop`

Checkout `git worktree` desde `develop` (79df323), 02/12/2026.

| Comando          | Resultado                                                                       |
| ---------------- | ------------------------------------------------------------------------------- |
| `pnpm install`   | Pasa (`Done in 1.9s`)                                                           |
| `pnpm lint`      | Pasa, código de salida 0                                                        |
| `pnpm typecheck` | Pasa, sin salida                                                                |
| `pnpm test`      | **1.ª corrida: falla 1.** 47 de 48 suites; 310 pruebas pasan, 1 falla, 5 `todo` |
| `pnpm test`      | 2.ª corrida: pasa. 48 de 48 suites; 311 pasan, 0 fallan, 5 `todo`               |

La falla de la 1.ª corrida fue `__tests__/components/ConfirmDialog.test.tsx`, prueba «shows its content every time it opens»: `Exceeded timeout of 5000 ms for a test`. La suite sola tarda 0,7 s y pasa. Es intermitente en frío (sin caché de Jest), igual que los casos ya corregidos en los PR #65 y #67. Se trata en T5 de la Fase 4.

## `TODO`, `FIXME` y `console.log`

`git grep -n -E "TODO|FIXME|console\.log"` en `src`, `app` y `__tests__`: **0 resultados**. No hay nada que quitar ni que pasar a `pendientes-conocidos.md`.

## Datos de ejemplo

| Dato                                    | Dónde                                | Estado                                                                                                                                                   |
| --------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Consolas (`MAQ #1` a `MAQ #5`) y mandos | `src/db/seedData.ts`                 | Inventario real del local, según VN (02/12/2026). Se mantiene; T12 agrega 2 consolas por tipo.                                                           |
| Tarifas                                 | `src/db/seedData.ts`, `tarifario.md` | Las aprobadas por VN. Se mantienen.                                                                                                                      |
| Catálogo de juegos                      | `src/db/seedData.ts`                 | **Ejemplo**, marcado en el código con «DATOS DE EJEMPLO, REEMPLAZAR POR EL CATÁLOGO REAL (HU-016)». T12 suma más. La interfaz ya no los marca (VN, T19). |

## Limpieza (T2)

| Revisión                       | Resultado                                                                                                                                                                                         |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `console.log`, `TODO`, `FIXME` | Ninguno en `src`, `app` ni `__tests__`.                                                                                                                                                           |
| Secretos en el código          | `git grep -i -E "api[_-]?key\|secret\|password\|token\|supabase\.co"` fuera de `docs` y del lock: solo nombres de funciones y variables (`pinService`, `autoRefreshToken`). Ningún valor escrito. |
| `.env`                         | Ignorado (`.gitignore`, línea 34) y no está en el repositorio.                                                                                                                                    |
| `.env.example`                 | Existe y está versionado. **Sin verificar** que no tenga valores: el agente no tiene permiso para leer archivos `.env*`. VN: revísalo a ojo.                                                      |
| Permisos de Android            | `app.json` declara solo `android.permission.VIBRATE` (alertas). Nada que quitar. Los permisos de red los suman los módulos de Expo.                                                               |

Sin cambios de código en T2: no había nada que corregir.
