# Verificación final de la 1.0.0

| Campo  | Valor                                                                                                       |
| ------ | ----------------------------------------------------------------------------------------------------------- |
| Fecha  | 02/12/2026                                                                                                  |
| Commit | `8d70691`, rama `docs/version-mvp` (`develop` en `31032f3` más los documentos de T6; sin cambios de código) |
| Tarea  | T7 de la Fase 4                                                                                             |
| Árbol  | Árbol de trabajo del repositorio, no un checkout nuevo: la rama solo agrega documentos a `develop`          |

## Resultados

| Comando           | Resultado                                                                               |
| ----------------- | --------------------------------------------------------------------------------------- |
| `pnpm install`    | Pasa: `Already up to date`, `Done in 4ms using pnpm v12.15.0`, código de salida 0       |
| `pnpm lint`       | Pasa, código de salida 0                                                                |
| `pnpm typecheck`  | Pasa, código de salida 0, sin salida                                                    |
| `pnpm test`       | Pasa: `Test Suites: 55 passed, 55 total`; `Tests: 5 todo, 358 passed, 363 total`; 5,4 s |
| `npx expo-doctor` | **19 de 20 comprobaciones pasan; 1 falla** (versiones de paquetes, abajo)               |

`pnpm test` solo muestra el `ExperimentalWarning` de SQLite de Node, sin avisos de rutas ni de `act()` (T24).

## Lo que falla: `expo-doctor`

Comprobación «Check that packages match versions required by installed Expo SDK»: 13 paquetes por debajo de la versión que pide el SDK 58.

| Paquete                          | Esperado | Instalado |
| -------------------------------- | -------- | --------- |
| `expo`                           | ~58.1.1  | 58.0.17   |
| `react-native-safe-area-context` | ~5.11.1  | 5.10.1    |
| `expo-constants`                 | ~58.0.16 | 58.0.13   |
| `expo-crypto`                    | ~58.0.9  | 58.0.7    |
| `expo-linking`                   | ~58.0.17 | 58.0.14   |
| `expo-network`                   | ~58.0.6  | 58.0.5    |
| `expo-router`                    | ~58.0.34 | 58.0.25   |
| `expo-splash-screen`             | ~58.0.15 | 58.0.14   |
| `expo-sqlite`                    | ~58.0.18 | 58.0.13   |
| `expo-status-bar`                | ~58.0.5  | 58.0.4    |
| `react-native`                   | 0.88.1   | 0.88.0    |
| `react-native-screens`           | ~4.30.1  | 4.30.0    |
| `jest-expo`                      | ~58.0.16 | 58.0.12   |

Son diferencias menores y de parche. No se corrigen en este PR (regla de la Fase 4: «Si algo falla, no lo arregles en el mismo PR»). Actualizar dependencias toca el APK y la base de datos (`expo-sqlite`): si VN lo quiere, va en una rama `fix/` aparte, con `npx expo install --check` y una pasada completa de pruebas, y obliga a generar otro APK.

## APK con EAS

**No generado.** Comando: `eas build -p android --profile preview` (`eas.json`: perfil `preview`, `buildType: apk`, distribución interna). La sesión de EAS está iniciada con la cuenta de VN, pero lanzar el build sube el código a los servidores de Expo y consume cuota, así que espera la autorización de VN. Los pasos para instalarlo están en [`docs/qa/generar-apk.md`](../qa/generar-apk.md). No hay keystore ni credenciales en el repositorio; EAS las administra.
