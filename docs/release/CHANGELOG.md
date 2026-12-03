# Registro de cambios

Todo sale del historial real de `git log` (sin los commits de fusión) y de `docs/release/estado-mvp.md`. No hay entradas inventadas. Las fechas son las de los commits.

## 1.0.0 · MVP (en preparación; la etiqueta no está creada)

Reúne los cuatro sprints y la Fase 4 (corte: 02/12/2026). La etiqueta `v1.0.0-mvp` la decide VN al fusionar `develop` en `main`.

### Sprint 1 · Sesiones de juego (21/10 al 18/11/2026)

- **HU-001 Apertura de sesión:** inicio de sesión con validaciones y transacción, diálogo con mandos, modalidad y alternativas, inicio en 2 toques.
- **HU-002 Cronómetro persistente:** tiempo calculado desde `started_at`, reloj compartido, recalculado al volver del segundo plano y sesiones restauradas desde SQLite.
- **HU-003 Tarificación por mandos:** motor de tarifas por bloques con recargo por mando y total estimado en vivo.
- **HU-004 Alerta de vencimiento:** estado de alerta sin duplicados, tarjeta ámbar que titila, vibración y aviso (ADR 0011).
- **Base:** proyecto Expo con Expo Router, ESLint, Prettier, Jest y CI; esquema Drizzle con migración inicial; muro de consolas con cronómetro y código cromático; guía de estilo y prototipo en Figma; APK de prueba con EAS.

### Sprint 2 · Cobro y caja (18 y 19/11/2026)

- **HU-005 Cierre y liquidación:** estados «Por cobrar» y «Cobrada», `calculateSettlement`, pantalla de resumen de cobro, cobro del tiempo jugado con redondeo a S/ 0.10 y tolerancia de 5 min.
- **HU-006 Cobro multimodal:** métodos de pago, tabla `payments`, validación con Zod y cobro atómico.
- **HU-007 Arqueo y conciliación:** turnos (`shifts`), cierre inmutable (RN-05), balance de caja y cobros a revisar.
- **HU-010 Vuelto:** cálculo y calculadora con teclado numérico.
- **Interfaz:** componentes de React Native Reusables, colores en HSL, tema claro y oscuro, Montserrat Alternates, pestañas y transiciones (ADR 0012 y 0014).

### Sprint 3 · Tiempo, salud y respaldo (19/11/2026)

- **HU-009 Extensión de tiempo:** tabla `session_extensions`; añadir 30 min, 1 h o 2 h, también con el tiempo ya cumplido.
- **HU-012 Semáforo de salud:** estados de salud, horas de uso y pestaña Salud.
- **HU-014 Mantenimiento:** tabla `maintenances`, alertas a las 150 y 500 h y aviso en el muro.
- **HU-008 Sincronización:** motor por lotes, conectividad con `expo-network`, indicador de respaldo y respaldo real en Supabase con sesión anónima y RLS por dueño (ADR 0015 y 0016).

### Sprint 4 · Catálogo, parámetros y fiados (27 y 28/11/2026)

- **HU-016 Catálogo de juegos:** datos, sincronización, búsqueda y pantallas de catálogo y gestión.
- **HU-015 Sustitución de mandos:** cambiar un mando averiado sin reiniciar la sesión (tabla `session_events`).
- **HU-013 Parametrización:** tarifas y reglas editables con PIN, cambio de PIN y código de recuperación, cobro por hora y recargo fijo por mando extra, tiempo libre por minuto jugado.
- **HU-011 Fiados:** clientes, abonos, límite de crédito, arqueo con abonos y total del turno sin fiado.

### Fase 4 · Pulido y MVP (02/12/2026)

- **Resumen:** nueva pestaña ordenada por urgencia, «Estado de las consolas» en grilla de 5 columnas y salud en barras.
- **Inventario:** 2 máquinas más por tipo de consola (migración que conserva los datos y semilla) y más juegos de ejemplo.
- **Catálogo:** lista virtualizada para que abra rápido, botón principal fijo abajo, sin marcas de datos de ejemplo en la interfaz y edición del nombre y las consolas de un juego.
- **Salud:** lista virtualizada para que la pestaña abra rápido.
- **Rendimiento y navegación:** el muro y las pestañas ocultas ya no se redibujan cada segundo; varios toques en una tarjeta ya no apilan la misma pantalla; el diálogo de confirmación no salta al aparecer; espacio bajo los avisos del muro.
- **Pruebas:** prueba de actualización desde datos del Sprint 1 y arranque sin Supabase, pruebas intermitentes estabilizadas, avisos de rutas y `act()` fuera de la salida.
- **Documentación:** estado real del MVP y puerta de calidad (`docs/release/estado-mvp.md`).

### Arreglos hechos durante los sprints

- Contraste de 4.5:1 en el texto sobre ámbar (T04) y detalle de las tarjetas que partía las líneas (T20).
- Build de EAS: `babel-preset-expo` y el plugin de JSX declarados (T19).
- Instalación limpia con la migración 0009 y consolas y mandos nuevos para celulares ya instalados.
- Aviso «Consola ocupada» al iniciar una sesión (HU-001) y aviso de mandos insuficientes al cambiar la selección.
- La sesión de prueba usa el precio por hora editado (HU-013).
