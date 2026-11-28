# Tarifario y regla de recargo

| Campo  | Valor                              |
| ------ | ---------------------------------- |
| Tarea  | T12 (TW-12) · TW-94 a TW-97        |
| Fecha  | 18/11/2026                         |
| Estado | Aprobado                           |
| Datos  | `src/db/seedData.ts` (`seedRates`) |
| Motor  | `src/services/tariff.ts` (T13)     |

## Aprobación

Revisión con cliente simulado: VN, en el rol de propietario del ciber, revisó la tabla, la regla de recargo y los casos de ejemplo, y los aprobó como tarifario vigente del MVP.

## Precios

Montos en soles. Desde HU-013 (28/11/2026, L24-L27) el tarifario se reduce a dos valores por consola, editables en «Configuración de Tarifas y Reglas»: el **precio por hora** con 1 mando y el **recargo por mando extra**, fijo por sesión. Los demás montos salen de la hora y no se editan.

| Tipo   | Por hora | Mando extra | 30 min | 2 h   | Por minuto (≈) |
| ------ | -------- | ----------- | ------ | ----- | -------------- |
| PS3    | 5.00     | 1.00        | 2.50   | 10.00 | 0.08           |
| PS4    | 7.00     | 1.00        | 3.50   | 14.00 | 0.12           |
| Switch | 8.00     | 1.00        | 4.00   | 16.00 | 0.13           |
| PS5    | 10.00    | 1.00        | 5.00   | 20.00 | 0.17           |
| Xbox   | 10.00    | 1.00        | 5.00   | 20.00 | 0.17           |

La tabla `rates` conserva las filas de 15, 30, 45 y 120 minutos, pero el motor solo lee la de 60. La migración `0014_flat_extra_controller.sql` pone el recargo en S/ 1.00 en los celulares ya instalados, solo donde seguía el valor inicial.

## Reglas

1. **Precio del tiempo** (HU-013, L24). Precio por hora × minutos ÷ 60, redondeado **hacia arriba a S/ 0.10** sobre ese total (`proRatedCents`, `src/services/tariff.ts`). Así salen el estimado de 30 min y 2 h, la extensión (HU-009) y el cobro (HU-005). Por ejemplo, PS5 2 h = S/ 20.00 y PS5 2 min = 0.34 → S/ 0.40.
2. **RN-01, recargo por mando** (HU-013, L26). Cada mando desde el segundo suma un monto fijo, una sola vez por sesión, sin importar el tiempo. No se redondea.
3. **Descuento en grupos.** En PS5 y Switch, desde el 4.º mando el recargo lleva 30 % de descuento, redondeado hacia abajo a S/ 0.10 (S/ 1.00 → S/ 0.70).
4. **Total** = precio del tiempo + recargos fijos de los mandos.
5. **RN-03, tiempo libre por minuto** (cambio del cliente, 28/11/2026; reemplaza los bloques de 15 min con 3 de gracia). Se cobra lo que marca el contador con la regla 1, más los recargos. Mínimo 1 minuto y un segundo más ya cuenta como minuto. No hay gracia.
6. **Tiempo fijo, cobrado por tiempo jugado** (cambio de VN, 19/11/2026). El tiempo contratado (30 min, 1 h o 2 h) solo fija el aviso y el monto estimado. Al finalizar se cobra lo que se jugó con la regla 1, aunque se corte antes o se pase, más los recargos. **Tolerancia de 5 minutos** al cumplirse lo contratado: hasta 5 minutos de exceso se cobra solo lo contratado; si se pasa de la tolerancia, se cobran todos los minutos jugados (`TOLERANCE_MINUTES`).
7. **Tiempo libre.** No hay monto al iniciar: se calcula al cerrar con el tiempo jugado. «Nueva sesión» muestra el precio aproximado por minuto (hora ÷ 60) y avisa que el total se redondea hacia arriba a S/ 0.10.

## Inventario

| Consola                 | Mandos |
| ----------------------- | ------ |
| PS3 #1, PS4 #1, Xbox #1 | 4      |
| PS5 #1, Switch #1       | 6      |

Los datos iniciales solo se cargan con la base vacía: un celular que ya tenía la app conserva su inventario anterior.

## Casos de ejemplo

Verificados en `__tests__/qa/hu-003-tarifas.test.ts`. El tiempo libre, también en `__tests__/services/settlement.test.ts`.

| #   | Consola | Modalidad | Mandos | Tiempo jugado       | Cálculo                               | Total    |
| --- | ------- | --------- | ------ | ------------------- | ------------------------------------- | -------- |
| 1   | PS4     | 1 h       | 1      | Hasta 1 h           | 7.00                                  | S/ 7.00  |
| 2   | PS4     | 1 h       | 3      | Hasta 1 h           | 7.00 + 1.00 × 2                       | S/ 9.00  |
| 3   | PS5     | 1 h       | 6      | Hasta 1 h           | 10.00 + 1.00 × 2 + 0.70 × 3           | S/ 14.10 |
| 4   | Xbox    | Libre     | 2      | 50 min              | 10.00 × 50 ÷ 60 = 8.333 → 8.40 + 1.00 | S/ 9.40  |
| 5   | Switch  | Libre     | 1      | 135 min             | 8.00 × 135 ÷ 60 = 18.00               | S/ 18.00 |
| 6   | PS4     | 1 h       | 1      | 37 min (se cortó)   | 7.00 × 37 ÷ 60 = 4.316                | S/ 4.40  |
| 7   | PS4     | 1 h       | 1      | 75 min (se pasó)    | 7.00 × 75 ÷ 60 = 8.75                 | S/ 8.80  |
| 8   | PS4     | 1 h       | 1      | 64 min (tolerancia) | se cobra la hora                      | S/ 7.00  |
| 9   | PS4     | 1 h       | 1      | 68 min (pasó 5 min) | 7.00 × 68 ÷ 60 = 7.933                | S/ 8.00  |
| 10  | PS5     | 2 h       | 1      | Hasta 2 h           | 10.00 × 120 ÷ 60                      | S/ 20.00 |
