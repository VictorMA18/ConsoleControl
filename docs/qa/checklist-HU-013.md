# Checklist manual de HU-013 · Configuración de tarifas y reglas

Lo ejecuta VN en el celular, una sola vez, al final del sprint.

- [x] La primera vez pide crear un PIN; después lo pide cada vez que se entra.
- [x] Un PIN incorrecto no deja entrar.
- [x] Cambiar el precio de una consola se aplica a la siguiente sesión que se inicie. (Acá no se aplico lo hice con la prueba rapida para la alerta donde faltan 6 minutos y se quedo con lo que se cobra por hora, quiero ver una solucion para eso)
  - Verificado por el agente en el emulador (28/11/2026): «Crear sesión de prueba» guardaba el precio del bloque de 30 min, que no cambia al editar la hora. Corregido: con PS3 a S/ 6.00 la hora, la sesión de prueba queda en S/ 3.00 y una sesión nueva de PS4 a S/ 8.00 estima S/ 4.00 por 30 min.
- [x] Una sesión que ya estaba en juego se cobra con el precio anterior. (aca no lo puedo hacer porque solo tengo 1 instacia de una clase por maquina)
  - Verificado por el agente en el emulador (28/11/2026) con una sola consola: se inició PS4 1 h a S/ 7.00, se cambió la hora a S/ 8.00 y se finalizó en la misma consola. Cobro: 6 min = S/ 0.70 (no S/ 0.80); «Añadir tiempo» siguió en S/ 10.50, S/ 14.00 y S/ 21.00.
- [x] Un valor negativo o vacío no se puede guardar y muestra el error.
- [x] Cambiar un umbral (descuadre, limpieza o pasta térmica) cambia el aviso correspondiente.
- [x] Una sesión de tiempo libre se cobra por los minutos jugados (PS5 con 1 mando: minutos jugados 2 min = S/ 0.4).
- [x] PS5 de 2 horas con 1 mando estima S/ 20.00 (ya no S/ 19.00).
- [x] El mando extra suma S/ 1.00 fijo por sesión, sin importar el tiempo (PS5, 2 h, 3 mandos: S/ 22.00), y S/ 0.70 desde el 4.º mando en Switch y PS5.
- [x] «Nueva sesión» muestra «≈ S/ 0.17 por minuto» (PS5) y «El total se redondea hacia arriba a S/ 0.10», también en tiempo libre.
- [x] La configuración edita solo el precio por hora y el mando extra de cada consola; 30 min, 2 horas y por minuto se recalculan al escribir.
- [x] «Guardar cambios» se ve sin desplazar la pantalla.
- [x] «Cambiar PIN» pide el PIN actual; con uno incorrecto no cambia.
- [x] Al crear el PIN se muestra un código de recuperación; con «Olvidé mi PIN» y ese código se pone un PIN nuevo y aparece otro código (el anterior ya no sirve).
- [x] En un celular con PIN creado antes de este cambio, la sección PIN avisa que no hay código y permite generarlo.

Los puntos 8 a 15 se añadieron por los pedidos de VN del 28/11/2026 (L24-L27 del ODD).

El punto 6 reemplaza a «Cambiar la gracia o el aviso previo cambia el comportamiento», porque VN eliminó la gracia y dejó el aviso fijo (28/11/2026). El punto 7 se añadió por el mismo cambio.

## Antes de empezar

- Reinicia con `pnpm start --clear`: Metro guarda las migraciones en caché.
