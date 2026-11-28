# Datos de prueba

| Campo  | Valor                                                                  |
| ------ | ---------------------------------------------------------------------- |
| Tarea  | T17 (TW-17) · TW-119                                                   |
| Fecha  | 06/11/2026                                                             |
| Fuente | `src/db/seedData.ts` y `src/services/tariff.ts` en `develop` (2d820b1) |
| Estado | Vigente                                                                |

Las tarifas y el inventario son los de [`../architecture/tarifario.md`](../architecture/tarifario.md).

## Consolas y mandos

Cinco consolas, una por tipo. PS5 y Switch tienen 6 mandos; las demás, 4 (`CONTROLLERS_BY_CONSOLE_TYPE`).

| Dato | Consola   | Tipo     | Mandos en el seed |
| ---- | --------- | -------- | ----------------- |
| D-01 | PS5 #1    | `ps5`    | 6                 |
|      | PS4 #1    | `ps4`    | 4                 |
|      | PS3 #1    | `ps3`    | 4                 |
|      | Xbox #1   | `xbox`   | 4                 |
|      | Switch #1 | `switch` | 6                 |

## Tarifario del seed

Montos en soles. Desde HU-013 solo cuentan el precio por hora con 1 mando y el recargo fijo por mando extra, una vez por sesión (RN-01). El tiempo se cobra como hora × minutos ÷ 60, redondeado hacia arriba a S/ 0.10. En `ps5` y `switch`, desde el 4.º mando el recargo lleva 30 % de descuento, redondeado hacia abajo a S/ 0.10 (S/ 0.70). Detalle en [`tarifario.md`](../architecture/tarifario.md).

| Tipo     | Por hora | Mando extra |
| -------- | -------- | ----------- |
| `ps3`    | 5.00     | 1.00        |
| `ps4`    | 7.00     | 1.00        |
| `switch` | 8.00     | 1.00        |
| `ps5`    | 10.00    | 1.00        |
| `xbox`   | 10.00    | 1.00        |

## Datos por caso

### D-02 · Sesión de referencia (CP-004, CP-005, CP-012)

PS5 #1 con `fijo_120` y 2 mandos, para que no venza durante la prueba. Otra consola en tiempo libre para CP-005. La referencia es un cronómetro externo.

### D-03 · CP-007, recargo por mando

| Consola | Modalidad | Mandos | Cálculo         | Total esperado |
| ------- | --------- | ------ | --------------- | -------------- |
| PS4     | `fijo_60` | 1      | 7.00            | S/ 7.00        |
| PS4     | `fijo_60` | 2      | 7.00 + 1.00     | S/ 8.00        |
| PS4     | `fijo_60` | 3      | 7.00 + 1.00 × 2 | S/ 9.00        |
| PS5     | `fijo_60` | 2      | 10.00 + 1.00    | S/ 11.00       |

### D-04 · CP-008, tiempo fijo con 1 mando

| Tipo     | `fijo_30` | `fijo_60` | `fijo_120` |
| -------- | --------- | --------- | ---------- |
| `ps3`    | S/ 2.50   | S/ 5.00   | S/ 10.00   |
| `ps4`    | S/ 3.50   | S/ 7.00   | S/ 14.00   |
| `switch` | S/ 4.00   | S/ 8.00   | S/ 16.00   |
| `ps5`    | S/ 5.00   | S/ 10.00  | S/ 20.00   |
| `xbox`   | S/ 5.00   | S/ 10.00  | S/ 20.00   |

### D-05 · CP-011, 6 mandos con `fijo_60`

| Consola                       | Cálculo                     | Total esperado |
| ----------------------------- | --------------------------- | -------------- |
| PS4 (sin descuento)           | 7.00 + 1.00 × 5             | S/ 12.00       |
| Xbox (sin descuento)          | 10.00 + 1.00 × 5            | S/ 15.00       |
| PS5 (mandos 4.º a 6.º a 0.70) | 10.00 + 1.00 × 2 + 0.70 × 3 | S/ 14.10       |

PS5 #1 tiene 6 mandos, así que el caso se ejecuta con ella.

### D-06 · CP-013, cuatro consolas

PS5 #1, PS4 #1, Xbox #1 y Switch #1, cada una con `fijo_60` y 1 mando.

## Tiempos esperados

| Caso   | Dato      | Resultado esperado             |
| ------ | --------- | ------------------------------ |
| CP-009 | `fijo_30` | Aviso a los 25 min de iniciar  |
| CP-010 | `fijo_30` | "Tiempo Cumplido" a los 30 min |
