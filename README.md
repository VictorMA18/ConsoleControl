# ConsoleControl Mobile

App móvil offline-first para controlar el alquiler de consolas en un ciber. Reemplaza el cuaderno con el que hoy se controlan los tiempos de juego, los cobros y el mantenimiento.

**Versión 1.0.0 (MVP).** Qué trae en [`docs/release/CHANGELOG.md`](docs/release/CHANGELOG.md), qué falta en [`docs/release/pendientes-conocidos.md`](docs/release/pendientes-conocidos.md) y el estado por historia en [`docs/release/estado-mvp.md`](docs/release/estado-mvp.md).

Antes de cambiar código lee [`AGENTS.md`](AGENTS.md). La documentación completa está en [`docs/`](docs/README.md).

## Qué hace

- **Sesiones de juego:** abrir una sesión en 2 toques, elegir mandos y modalidad (tiempo fijo o libre), cronómetro que sobrevive al cierre de la app y alerta de vencimiento.
- **Cobro y caja:** tarifas por bloques con recargo por mando extra, pago en efectivo, Yape, Plin o fiado, vuelto, arqueo y cierre de turno inmutable.
- **Fiados:** clientes, abonos y límite de crédito.
- **Salud y mantenimiento:** semáforo por máquina, horas de uso y alertas de mantenimiento a las 150 y 500 h; cambio de un mando averiado sin reiniciar la sesión.
- **Catálogo de juegos:** búsqueda y en qué consola está cada juego.
- **Resumen:** lo que necesita atención, el dinero del turno, el estado de las consolas y la salud, en ese orden.
- **Offline-first:** todo funciona sin internet; el respaldo en Supabase es opcional y se sincroniza cuando hay red.

## Capturas

APK 1.0.0 en un emulador Android de gama baja (720 × 1600), instalación limpia.

|                                            Muro de consolas                                            |                                              Sesión en juego                                              |                                           Nueva sesión                                            |
| :----------------------------------------------------------------------------------------------------: | :-------------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------: |
| <img src="docs/img/01-muro.png" width="220" alt="Muro de consolas con todas las máquinas disponibles"> | <img src="docs/img/02-sesion-en-juego.png" width="220" alt="MAQ #1 en juego con el cronómetro corriendo"> | <img src="docs/img/03-nueva-sesion.png" width="220" alt="Diálogo para elegir mandos y modalidad"> |

|                                            Cobro                                            |                                            Caja                                            |                                                      Resumen                                                      |
| :-----------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------------------: |
| <img src="docs/img/04-cobro.png" width="220" alt="Cobro en efectivo con el total a cobrar"> | <img src="docs/img/05-caja.png" width="220" alt="Caja con el total del turno y el arqueo"> | <img src="docs/img/06-resumen.png" width="220" alt="Resumen con el dinero del turno y el estado de las consolas"> |

|                                           Salud                                           |                                       Catálogo de juegos                                        |                                 Sistema                                 |
| :---------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------: |
| <img src="docs/img/07-salud.png" width="220" alt="Salud de las máquinas y mantenimiento"> | <img src="docs/img/08-catalogo.png" width="220" alt="Catálogo: en qué consola está cada juego"> | <img src="docs/img/09-sistema.png" width="220" alt="Ajustes de la app"> |

## Tecnologías

| Capa              | Qué se usa                                               |
| ----------------- | -------------------------------------------------------- |
| App               | Expo SDK 58, React Native 0.88, React 19, TypeScript     |
| Navegación        | Expo Router                                              |
| Interfaz          | NativeWind y React Native Reusables                      |
| Datos locales     | SQLite (`expo-sqlite`) con Drizzle ORM, fuente de verdad |
| Formularios       | React Hook Form y Zod                                    |
| Respaldo (opt.)   | Supabase, con sesión anónima y RLS por dispositivo       |
| Pruebas y calidad | Jest, ESLint, Prettier y GitHub Actions                  |

Las decisiones de arquitectura están en [`docs/adr/`](docs/adr/).

## Instalar el APK

El APK de la 1.0.0 se descarga de [Releases](https://github.com/VictorMA18/ConsoleControl/releases). Se instala en Android activando la instalación desde orígenes desconocidos. La primera vez crea la base de datos con el inventario y las tarifas del local sin ninguna configuración.

## Requisitos

- Node LTS.
- pnpm (`npm install -g pnpm`).
- Git.
- Expo Go en el celular, o un emulador de Android.

## Ejecutar

```bash
pnpm install
pnpm start
```

Escanea el código QR con Expo Go (Android) o con la cámara (iOS). El celular y la computadora deben estar en la misma red.

## Comandos

| Comando          | Para qué                        |
| ---------------- | ------------------------------- |
| `pnpm start`     | Iniciar Expo                    |
| `pnpm android`   | Abrir en un emulador de Android |
| `pnpm lint`      | ESLint                          |
| `pnpm typecheck` | Verificar tipos de TypeScript   |
| `pnpm test`      | Pruebas con Jest                |
| `pnpm format`    | Aplicar Prettier                |

## Variables de entorno

El respaldo en Supabase es opcional. Para activarlo copia `.env.example` a `.env` y completa `EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_ANON_KEY`. Sin ellas la app funciona igual, sin respaldo. Para generar el APK, consulta [`docs/qa/generar-apk.md`](docs/qa/generar-apk.md).

## Estructura

| Carpeta     | Contenido                                   |
| ----------- | ------------------------------------------- |
| `app/`      | Pantallas y rutas (Expo Router)             |
| `src/`      | Lógica, base de datos, componentes y estado |
| `__tests__` | Pruebas de Jest                             |
| `supabase/` | Migraciones del respaldo                    |
| `docs/`     | Especificaciones, ADR, QA y release         |

## Equipo

Proyecto del curso de Laboratorio de GPS (UNSA), equipo «The Wolfs».

## Licencia

[MIT](LICENSE).

Antes de abrir un pull request deben pasar `pnpm lint`, `pnpm typecheck` y `pnpm test`. El flujo de ramas está en [`docs/guides/flujo-git.md`](docs/guides/flujo-git.md).
