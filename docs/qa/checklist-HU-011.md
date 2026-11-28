# Checklist manual de HU-011 · Fiados

Lo ejecuta VN en el celular, una sola vez, al final del sprint.

- [x] Cobrar una sesión con fiado a "Juan" crea su deuda.
- [x] El saldo de Juan se ve en la lista de clientes.
- [x] Un abono parcial actualiza el saldo de inmediato.
- [x] Un abono total lo deja en cero.
- [x] El abono en efectivo aparece en el arqueo del día.
- [x] Un cliente que supera el límite no puede recibir otro fiado.

Añadidos después de la aprobación (pedido de VN, 28/11/2026):

- [x] «Total del turno» no incluye el fiado, que se muestra aparte como por cobrar.
- [x] Al tocar un turno cerrado se ve su resumen, arqueo, cobros y abonos.

## Antes de empezar

- Reinicia con `pnpm start --clear`: Metro guarda las migraciones en caché.
- La lista de clientes está en Caja, en «Fiados».
