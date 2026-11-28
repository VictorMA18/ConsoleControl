# PIN de «Configuración de Tarifas y Reglas»

## Para qué sirve

Evita que alguien cambie precios o reglas por accidente o por curiosidad. **No es seguridad fuerte** frente a alguien con acceso al teléfono.

- Se crea la primera vez que se entra y se pide cada vez que se vuelve a entrar.
- No hay un PIN por defecto.
- Con 3 intentos fallidos hay que esperar 30 segundos. Cerrar la app no salta la espera.
- Solo se guarda un hash con sal en el almacenamiento seguro (`expo-secure-store`), nunca el PIN.

## Si se olvida el PIN

No hay recuperación en el MVP. La única forma de restablecerlo a mano es borrar los datos de la app en Android:

1. Ajustes del celular → Aplicaciones → ConsoleControl (en desarrollo, Expo Go).
2. Almacenamiento → Borrar datos.

> **Atención: esto borra también toda la base de datos del celular** (sesiones, cobros, turnos, juegos y precios). La app vuelve a los datos iniciales. La copia en Supabase no se puede restaurar desde la app, porque la sincronización es solo de subida (ADR 0008).

Antes de borrar, abre la app con internet y espera a que no queden registros pendientes de sincronizar.
