# HU-016: Catálogo rápido de juegos

**Jira:** pendiente

**Como** administrador del ciber, **quiero** buscar un videojuego y ver en qué consolas está disponible, **para** responder al cliente de inmediato sin revisar consola por consola.

| Campo                     | Valor                                    |
| ------------------------- | ---------------------------------------- |
| Estimación                | 3 Story Points                           |
| Casos de uso / requisitos | RF-14 (requisito nuevo, sin caso de uso) |
| Dependencias técnicas     | Inventario de consolas                   |

## Criterios de aceptación (Given-When-Then)

- DADO QUE el catálogo de juegos por consola está cargado en la aplicación,
- CUANDO el administrador escribe el nombre de un juego en el buscador,
- ENTONCES el sistema muestra las consolas donde está disponible en menos de 1 segundo y también funciona sin conexión.

## Notas técnicas

- **Datos:** tablas `games` (nombre y nombre normalizado) y `game_consoles` (qué consolas del inventario lo tienen), migración 0011.
- **Quitar un juego:** no borra filas; marca `removed_at`. El respaldo en la nube es en un solo sentido y no borra (ADR 0008 y 0016). El índice único del nombre solo cuenta los juegos sin quitar, así que se puede volver a agregar.
- **Datos de ejemplo:** la semilla (`seedGames`) es una lista corta, **de ejemplo, para reemplazar por el catálogo real**. Desde la Fase 4 (decisión de VN, 02/12/2026) la interfaz ya no los marca ni avisa: solo el código y `docs/release/estado-mvp.md` dicen cuáles son de ejemplo.
- **Lógica:** `searchGames(query, games)` (`src/services/gameSearch.ts`) ignora mayúsculas, tildes y espacios sobrantes y acepta coincidencia parcial. Una búsqueda vacía devuelve como máximo 20 juegos.
- **Interfaz:** pantalla Catálogo (botón en la cabecera del muro) y pantalla de gestión para agregar, editar (nombre y consolas; pedido de VN en la Fase 4) y quitar juegos. Editar marca quitado el juego anterior y guarda uno nuevo, sin borrar filas (ADR 0016).
- Por confirmar con VN: la ubicación del botón del catálogo y el límite de 20 resultados con la búsqueda vacía.
