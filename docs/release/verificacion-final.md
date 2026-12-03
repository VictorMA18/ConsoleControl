# Verificación final de la 1.0.0

| Campo  | Valor                                                                                                                 |
| ------ | --------------------------------------------------------------------------------------------------------------------- |
| Fecha  | 02/12/2026                                                                                                            |
| Commit | `f1ca58e`, rama `docs/version-mvp` sobre `develop` en `ca4002b` (con el PR #70 de dependencias; solo suma documentos) |
| Tarea  | T7 de la Fase 4                                                                                                       |
| Árbol  | Árbol de trabajo del repositorio, no un checkout nuevo: la rama solo agrega documentos a `develop`                    |

## Resultados

| Comando           | Resultado                                                                               |
| ----------------- | --------------------------------------------------------------------------------------- |
| `pnpm install`    | Pasa: `Already up to date`, `Done in 4ms using pnpm v12.15.0`, código de salida 0       |
| `pnpm lint`       | Pasa, código de salida 0                                                                |
| `pnpm typecheck`  | Pasa, código de salida 0, sin salida                                                    |
| `pnpm test`       | Pasa: `Test Suites: 55 passed, 55 total`; `Tests: 5 todo, 358 passed, 363 total`; 5,4 s |
| `npx expo-doctor` | **19 de 20 comprobaciones pasan; 1 falla** (versiones de paquetes, abajo)               |

`pnpm test` solo muestra el `ExperimentalWarning` de SQLite de Node, sin avisos de rutas ni de `act()` (T24).

## Dependencias (PR #70)

La primera corrida de `expo-doctor` (02/12/2026, sobre `31032f3`) dio 19/20: 13 paquetes por debajo de lo que pide el SDK 58. Se corrigieron en el PR #70 (`fix/dependencias-sdk-58`, fusionado en `ca4002b`) y la corrida de arriba ya da 20/20.

## APK con EAS

| Campo         | Valor                                                                                                                                                    |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado        | **Generado** (`FINISHED`), 02/12/2026                                                                                                                    |
| Comando       | `eas build -p android --profile preview` (autorizado por VN)                                                                                             |
| Build vigente | [`8cd513bb-590d-4996-a8f9-8e4894429ec0`](https://expo.dev/accounts/victornma/projects/consolecontrol-mobile/builds/8cd513bb-590d-4996-a8f9-8e4894429ec0) |
| Commit        | `9151f49`                                                                                                                                                |
| Identificador | `pe.thewolfs.consolecontrol`, versión 1.0.0, SDK 58, distribución interna                                                                                |
| Vence         | El archivo se borra de Expo el 16/12/2026; hay que descargarlo antes                                                                                     |

**Build reemplazado:** `9bb9ce18-7528-4cdd-bcf5-6a06bdb45313` (commit `f1ca58e`). No traía las variables de Supabase y mostraba «Sin nube» (ERR-001, [`errores-local.md`](../qa/errores-local.md)). No se debe instalar.

Variables del entorno `preview` de EAS, comprobadas por nombre con `eas env:list preview` antes del build vigente: `EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_ANON_KEY`.

**Prueba de VN (02/12/2026):** instaló el APK vigente `8cd513bb` y confirmó que por ahora todo funciona correctamente. No detalló casilla por casilla: [`checklist-entrega.md`](checklist-entrega.md) sigue sin marcar y la completa VN. Es el primer APK con `expo-sqlite` 58.0.18 y las demás dependencias nuevas. Instalación en [`docs/qa/generar-apk.md`](../qa/generar-apk.md). No hay keystore ni credenciales en el repositorio; EAS las administra.
