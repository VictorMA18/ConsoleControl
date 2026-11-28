# Checklist manual de HU-016 · Catálogo rápido de juegos

Lo ejecuta VN en el celular, una sola vez, al final del sprint.

- [ ] Escribir parte de un nombre muestra las consolas casi al instante.
- [ ] Con el modo avión activado, la búsqueda funciona igual.
- [ ] Agregar un juego nuevo lo hace aparecer en la búsqueda.
- [ ] Quitar un juego lo saca de la búsqueda.

## Antes de empezar

- Reinicia con `pnpm start --clear`: Metro guarda las migraciones en caché.
- Las tablas `games` y `game_consoles` ya están en Supabase.

## Respaldo e instalación

- [ ] Con internet, el indicador pasa a «Nube al día» y en Supabase aparecen `games` y `game_consoles`.
- [ ] En el celular que ya tenía datos, las consolas, sesiones y turnos siguen como antes.
- [ ] En una instalación limpia (borrando los datos de la app), arranca con las 5 máquinas y los juegos de ejemplo. Requiere el arreglo de la migración 0009 (`fix/instalacion-limpia`). **Hazlo al final: borra los datos locales.**
