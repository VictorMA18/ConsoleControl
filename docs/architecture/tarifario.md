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

## Precios por bloque

Montos en soles. `Precio` es el bloque con 1 mando. `Extra` es el recargo del bloque por cada mando desde el segundo (RN-01).

| Tipo                  | 15 min      | 30 min      | 45 min      | 60 min       | 120 min      |
| --------------------- | ----------- | ----------- | ----------- | ------------ | ------------ |
| PS3 precio / extra    | 1.50 / 0.50 | 2.50 / 1.00 | 4.00 / 1.50 | 5.00 / 2.00  | 9.00 / 3.50  |
| PS4 precio / extra    | 2.00 / 1.00 | 3.50 / 1.50 | 5.50 / 2.50 | 7.00 / 3.00  | 13.00 / 5.50 |
| Switch precio / extra | 2.00 / 1.00 | 4.00 / 2.00 | 6.00 / 3.00 | 8.00 / 3.50  | 15.00 / 6.50 |
| PS5 precio / extra    | 2.50 / 1.50 | 5.00 / 2.50 | 7.50 / 3.50 | 10.00 / 4.50 | 19.00 / 8.50 |
| Xbox precio / extra   | 2.50 / 1.50 | 5.00 / 2.50 | 7.50 / 3.50 | 10.00 / 4.50 | 19.00 / 8.50 |

## Reglas

1. **RN-01, recargo por mando.** Cada bloque cobra el precio de la consola más un extra por cada mando desde el segundo.
2. **Descuento en grupos.** En PS5 y Switch, desde el 4.º mando el extra lleva 30 % de descuento, redondeado hacia abajo a S/ 0.10.
3. **RN-03, tiempo libre por minuto** (cambio del cliente, 28/11/2026; reemplaza los bloques de 15 min con 3 de gracia). Se cobra lo que marca el contador: precio de 1 hora con sus mandos (incluido el descuento de grupo) × minutos jugados ÷ 60, redondeado **hacia arriba a S/ 0.10**. Mínimo 1 minuto y un segundo más ya cuenta como minuto. No hay gracia.
4. **Tiempos contratados largos.** Pasada la hora se suman bloques: primero los de 2 h, luego uno de 1 h y el resto (15, 30 o 45). Por ejemplo, 135 min = 120 + 15.
5. **Tiempo fijo, cobrado por tiempo jugado** (cambio de VN, 19/11/2026). El tiempo contratado (30 min, 1 h o 2 h) solo fija el aviso y el monto estimado. Al finalizar se cobra lo que se jugó, aunque se corte antes o se pase: precio de 1 hora con sus mandos (incluido el descuento de grupo) × minutos jugados ÷ 60, redondeado **hacia arriba a S/ 0.10** para que no queden céntimos sueltos. Un segundo más ya cuenta como minuto (`proRatedCents`, `src/services/tariff.ts`). **Tolerancia de 5 minutos** al cumplirse lo contratado: hasta 5 minutos de exceso se cobra solo lo contratado; si se pasa de la tolerancia, se cobran todos los minutos jugados (`TOLERANCE_MINUTES`).
6. **Tiempo libre.** No hay monto al iniciar: se calcula al cerrar con el tiempo jugado.

## Inventario

| Consola                 | Mandos |
| ----------------------- | ------ |
| PS3 #1, PS4 #1, Xbox #1 | 4      |
| PS5 #1, Switch #1       | 6      |

Los datos iniciales solo se cargan con la base vacía: un celular que ya tenía la app conserva su inventario anterior.

## Casos de ejemplo

Verificados en `__tests__/qa/hu-003-tarifas.test.ts`. El tiempo libre, también en `__tests__/services/settlement.test.ts`.

| #   | Consola | Modalidad | Mandos | Tiempo jugado       | Cálculo                     | Total    |
| --- | ------- | --------- | ------ | ------------------- | --------------------------- | -------- |
| 1   | PS4     | 1 h       | 1      | Hasta 1 h           | 7.00                        | S/ 7.00  |
| 2   | PS4     | 1 h       | 3      | Hasta 1 h           | 7.00 + 3.00 × 2             | S/ 13.00 |
| 3   | PS5     | 1 h       | 6      | Hasta 1 h           | 10.00 + 4.50 × 2 + 3.10 × 3 | S/ 28.30 |
| 4   | Xbox    | Libre     | 2      | 50 min              | 14.50 × 50 ÷ 60 = 12.083    | S/ 12.10 |
| 5   | Switch  | Libre     | 1      | 135 min             | 8.00 × 135 ÷ 60 = 18.00     | S/ 18.00 |
| 6   | PS4     | 1 h       | 1      | 37 min (se cortó)   | 7.00 × 37 ÷ 60 = 4.316      | S/ 4.40  |
| 7   | PS4     | 1 h       | 1      | 75 min (se pasó)    | 7.00 × 75 ÷ 60 = 8.75       | S/ 8.80  |
| 8   | PS4     | 1 h       | 1      | 64 min (tolerancia) | se cobra la hora            | S/ 7.00  |
| 9   | PS4     | 1 h       | 1      | 68 min (pasó 5 min) | 7.00 × 68 ÷ 60 = 7.933      | S/ 8.00  |
