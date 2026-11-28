# Checklist manual de HU-013 · Configuración de tarifas y reglas

Lo ejecuta VN en el celular, una sola vez, al final del sprint.

- [ ] La primera vez pide crear un PIN; después lo pide cada vez que se entra.
- [ ] Un PIN incorrecto no deja entrar.
- [ ] Cambiar el precio de una consola se aplica a la siguiente sesión que se inicie.
- [ ] Una sesión que ya estaba en juego se cobra con el precio anterior.
- [ ] Un valor negativo o vacío no se puede guardar y muestra el error.
- [ ] Cambiar un umbral (descuadre, limpieza o pasta térmica) cambia el aviso correspondiente.
- [ ] Una sesión de tiempo libre se cobra por los minutos jugados (PS5 con 1 mando: 20 min = S/ 3.40).

El punto 6 reemplaza a «Cambiar la gracia o el aviso previo cambia el comportamiento», porque VN eliminó la gracia y dejó el aviso fijo (28/11/2026). El punto 7 se añadió por el mismo cambio.

## Antes de empezar

- Reinicia con `pnpm start --clear`: Metro guarda las migraciones en caché.
