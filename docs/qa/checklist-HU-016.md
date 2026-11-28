# Checklist manual de HU-016 · Catálogo rápido de juegos

Lo ejecuta VN en el celular, una sola vez, al final del sprint.

- [x] Escribir parte de un nombre muestra las consolas casi al instante.
- [x] Con el modo avión activado, la búsqueda funciona igual.
- [x] Agregar un juego nuevo lo hace aparecer en la búsqueda.
- [x] Quitar un juego lo saca de la búsqueda.

## Antes de empezar

- Reinicia con `pnpm start --clear`: Metro guarda las migraciones en caché.
- Las tablas `games` y `game_consoles` ya están en Supabase.

## Respaldo e instalación

- [x] Con internet, el indicador pasa a «Nube al día» y en Supabase aparecen `games` y `game_consoles`.
- [x] En el celular que ya tenía datos, las consolas, sesiones y turnos siguen como antes.
- [x] En una instalación limpia (borrando los datos de la app), arranca con las 5 máquinas y los juegos de ejemplo. Requiere el arreglo de la migración 0009 (`fix/instalacion-limpia`). **Hazlo al final: borra los datos locales.**
