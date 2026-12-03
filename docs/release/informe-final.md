# Informe final de la Fase 4

| Campo   | Valor                                                                                            |
| ------- | ------------------------------------------------------------------------------------------------ |
| Fecha   | 02/12/2026                                                                                       |
| Base    | `develop` en `34b9457` (PR #72 fusionado)                                                        |
| Versión | 1.0.0 (MVP)                                                                                      |
| Tarea   | T11 de la Fase 4                                                                                 |
| Fuente  | `estado-mvp.md`, `verificacion-final.md`, `pendientes-conocidos.md` y `docs/qa/errores-local.md` |

Los seis puntos siguen el formato pedido en las instrucciones de la Fase 4 (sección 6).

## 1. Estado de las historias

Las 16 historias del MVP (HU-001 a HU-016, 75 puntos) están en `develop`. Ninguna está ausente ni parcial en el código. HU-017 es «Won't Have» y queda fuera.

| Grupo                  | Historias       | En `develop` | Pruebas automáticas | Prueba manual registrada                            |
| ---------------------- | --------------- | ------------ | ------------------- | --------------------------------------------------- |
| Must Have              | HU-001 a HU-008 | Sí           | Sí                  | HU-001 a HU-004: aprobadas el 18/11/2026            |
| Should / Could / otras | HU-009 a HU-016 | Sí           | Sí                  | HU-011, HU-013, HU-015 y HU-016: checklist completo |

Sin prueba manual registrada: HU-005 a HU-008, HU-009, HU-010, HU-012 y HU-014. VN dijo el 02/12/2026 que «por ahora todo funciona correctamente» con el APK instalado, pero no marcó casilla por casilla. El detalle por historia está en [`estado-mvp.md`](estado-mvp.md).

## 2. Errores recibidos

| Error   | Severidad | Qué pasaba                         | Resultado                                                                                                                                       |
| ------- | --------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| ERR-001 | Alta      | El APK mostraba «Sin nube» siempre | Corregido. Sin cambios de código: faltaban las variables de Supabase en el entorno `preview` de EAS. APK nuevo (`8cd513bb`), confirmado por VN. |

Es el único error del APK que VN registró. No hay errores abiertos ni sin corregir. Detalle y causa en [`errores-local.md`](../qa/errores-local.md). Las pruebas en el local (07 al 10/12) siguen siendo el momento para registrar otros; si aparece alguno se atiende con su rama `fix/ERR-00X-…` y su PR.

Además del error, VN pidió dos grupos de ajustes durante la fase, ya integrados: los del checklist del Resumen (T13 a T23: aviso de tiempo, mapa de consolas con grilla, rendimiento del catálogo y de Salud, modales, doble pantalla, botón de «Gestionar juegos», edición de juegos) y los avisos de las pruebas (T24).

## 3. Limpieza y hallazgos

| Revisión                       | Resultado                                                                                                                                                                                                            |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `console.log`, `TODO`, `FIXME` | Ninguno en `src`, `app` ni `__tests__`.                                                                                                                                                                              |
| Secretos en el código          | Ningún valor escrito; solo nombres de funciones y variables. No se copió ningún valor.                                                                                                                               |
| `.env` / `.env.example`        | `.env` ignorado y fuera del repositorio. `.env.example` sin verificar (el agente no lee archivos `.env*`): VN debe revisarlo a ojo.                                                                                  |
| Permisos de Android            | Solo `VIBRATE`. Nada que quitar.                                                                                                                                                                                     |
| Datos de ejemplo               | El inventario se mantiene como el real del local (decisión de VN); T12 sumó 2 consolas por tipo con migración que conserva datos. El catálogo de juegos es de ejemplo y la interfaz ya no lo marca (decisión de VN). |
| Actualización de datos         | Prueba permanente de migraciones en orden con datos del primer sprint.                                                                                                                                               |
| Dependencias                   | 13 paquetes alineados con el SDK 58 (PR #70); `expo-doctor` pasó de 19/20 a 20/20.                                                                                                                                   |

## 4. Puerta de calidad

Corrida del 02/12/2026 sobre `develop` en `34b9457`, antes de escribir este informe:

| Comando           | Resultado                                                                         |
| ----------------- | --------------------------------------------------------------------------------- |
| `pnpm install`    | `Already up to date`, `Done in 3ms`                                               |
| `pnpm lint`       | Pasa, código de salida 0                                                          |
| `pnpm typecheck`  | Pasa, código de salida 0                                                          |
| `pnpm test`       | `Test Suites: 55 passed, 55 total`; `Tests: 5 todo, 358 passed, 363 total`; 5,6 s |
| `npx expo-doctor` | `20/20 checks passed. No issues detected!`                                        |

## 5. APK

Generado con `eas build -p android --profile preview`, autorizado por VN.

- **Build vigente:** `8cd513bb-590d-4996-a8f9-8e4894429ec0`, estado `FINISHED`, commit `9151f49`, `pe.thewolfs.consolecontrol` 1.0.0, SDK 58.
- **Reemplazado:** `9bb9ce18` (sin variables de Supabase; no instalar).
- **Vence:** el archivo se borra de Expo el 16/12/2026. Hay que descargarlo antes.
- VN lo instaló y confirmó que funciona. Falta el [`checklist-entrega.md`](checklist-entrega.md), que completa VN.

## 6. Lo que se necesita de VN

| Qué                                                                             | Para qué                                                                             |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Probar en el local (07 al 10/12) y registrar errores en `errores-local.md`      | Cubrir HU-005 a HU-010, HU-012 y HU-014                                              |
| Marcar [`checklist-entrega.md`](checklist-entrega.md)                           | Cerrar la entrega                                                                    |
| Cargar el inventario y el catálogo de juegos reales del local                   | Hoy el catálogo es de ejemplo                                                        |
| Revisar a ojo que `.env.example` no tenga valores                               | No se pudo verificar desde el agente                                                 |
| Decidir la etiqueta `v1.0.0-mvp` y fusionar `develop` en `main`                 | El agente no etiqueta ni fusiona                                                     |
| Descargar el APK antes del 16/12/2026                                           | Vence en Expo                                                                        |
| Las decisiones abiertas de [`pendientes-conocidos.md`](pendientes-conocidos.md) | Criterio de «Conforme», horas con cambio de mando, MoSCoW de HU-006, HU-007 y HU-010 |

## Jira, Figma y release

| Qué                | Estado                                                                                                                                                                                                                         |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Jira (proyecto TW) | Historias HU-005 a HU-016 creadas (TW-149 a TW-160) y tareas de la Fase 4 (TW-161 a TW-172, más el error ERR-001 como TW-170), todas en «Listo». TW-173 (PR a `main`) sigue en «Por hacer». No se tocó ninguna tarea anterior. |
| Figma              | Página nueva «Fase 4 · MVP 1.0.0» con 9 pantallas editables de 360 × 800. La página «Prototipo Sprint 1» no se modificó.                                                                                                       |
| Release en GitHub  | `v1.0.0-mvp` en **borrador**, apuntando a `develop`, con las notas del CHANGELOG y el APK adjunto. La etiqueta no existe hasta que VN lo publique.                                                                             |
| Packages en GitHub | Nada que publicar (es una app móvil, no una librería).                                                                                                                                                                         |

Antes de publicar el release: el APK lleva las variables de Supabase y el acceso es anónimo ([ADR 0016](../adr/)), así que un release público las expone. VN debe decidir si lo publica con el APK adjunto o solo con las notas y la ruta de descarga de Expo.
