// Pantallas de la pila principal (app/_layout.tsx), fuera de las pestañas.
export const STACK_SCREENS = [
  'sesion/[consoleId]',
  'cobro/[sessionId]',
  'dev/persistencia',
  'dev/spike-cronometro',
  'salud/[consoleId]',
  'catalogo/index',
  'catalogo/gestion',
  'configuracion',
  'clientes/index',
  'clientes/[customerId]',
  'turnos/[shiftId]',
] as const;
