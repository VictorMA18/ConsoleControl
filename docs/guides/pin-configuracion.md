# PIN de «Configuración de Tarifas y Reglas»

## Para qué sirve

Evita que alguien cambie precios o reglas por accidente o por curiosidad. **No es seguridad fuerte** frente a alguien con acceso al teléfono.

- Se crea la primera vez que se entra y se pide cada vez que se vuelve a entrar.
- No hay un PIN por defecto.
- Con 3 intentos fallidos hay que esperar 30 segundos. Cerrar la app no salta la espera.
- Solo se guarda un hash con sal en el almacenamiento seguro (`expo-secure-store`), nunca el PIN.

## Código de recuperación

Al crear el PIN, la app muestra **una sola vez** un código de 8 caracteres (por ejemplo, `ABCD-EFGH`). Anótalo y guárdalo lejos del celular. Como el PIN, solo se guarda como hash con sal.

- No lleva `0`, `O`, `1`, `I` ni `L`, para que no se confundan al anotarlo. Se puede escribir en minúsculas y con o sin guion.
- Con 3 códigos incorrectos también hay que esperar 30 segundos.
- En **Configuración → PIN → Generar otro código** se crea uno nuevo; el anterior deja de servir.
- Si el PIN se creó antes de que existiera el código, esa misma sección avisa que no hay código y ofrece generarlo.

## Cambiar el PIN

En **Configuración → PIN → Cambiar PIN**: escribe el PIN actual y dos veces el nuevo. El código de recuperación sigue valiendo.

## Si se olvida el PIN

1. En la pantalla del PIN, toca **Olvidé mi PIN**.
2. Escribe el código de recuperación y dos veces el PIN nuevo.
3. La app muestra un código de recuperación **nuevo**: anótalo, porque el anterior ya no sirve.

## Último recurso: sin PIN ni código

Si se perdieron el PIN y el código, la única forma es borrar los datos de la app en Android:

1. Ajustes del celular → Aplicaciones → ConsoleControl (en desarrollo, Expo Go).
2. Almacenamiento → Borrar datos.

> **Atención: esto borra también toda la base de datos del celular** (sesiones, cobros, turnos, juegos y precios). La app vuelve a los datos iniciales. La copia en Supabase no se puede restaurar desde la app, porque la sincronización es solo de subida (ADR 0008).

Antes de borrar, abre la app con internet y espera a que no queden registros pendientes de sincronizar.
