# Checklist manual de HU-011 · Fiados

Lo ejecuta VN en el celular, una sola vez, al final del sprint.

- [ ] Cobrar una sesión con fiado a "Juan" crea su deuda.
- [ ] El saldo de Juan se ve en la lista de clientes.
- [ ] Un abono parcial actualiza el saldo de inmediato.
- [ ] Un abono total lo deja en cero.
- [ ] El abono en efectivo aparece en el arqueo del día.
- [ ] Un cliente que supera el límite no puede recibir otro fiado.

## Antes de empezar

- Reinicia con `pnpm start --clear`: Metro guarda las migraciones en caché.
- La lista de clientes está en Caja, en «Fiados».
