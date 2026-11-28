# ADR 0017 · expo-secure-store para el PIN de la configuración

## Estado

Aceptada

## Fecha

28/11/2026

## Contexto

La pantalla «Configuración de Tarifas y Reglas» (HU-013) se protege con un PIN de 4 dígitos. Solo debe guardarse un hash con sal, en el almacenamiento seguro del celular. El stack no incluía ninguno; el proyecto ya usa `expo-crypto` para el UUID y el hash.

## Decisión

Usar `expo-secure-store`, instalado con `npx expo install`. Viene incluido en Expo Go para el SDK 58. Guarda el hash con su sal y el contador de intentos fallidos.

## Alternativas descartadas

- Guardar el hash en SQLite: la base se respalda en la nube y no es un almacenamiento cifrado.
- AsyncStorage: no cifra y no está en el stack.

## Consecuencias

- Solo `src/services/pinService.ts` importa `expo-secure-store`.
- El PIN evita cambios accidentales o curiosos. No es seguridad fuerte frente a alguien con acceso al teléfono: son 10 000 combinaciones.
- Recuperación con un código de 8 caracteres guardado también como hash con sal en el mismo almacenamiento (HU-013, L26); ver [la guía del PIN](../guides/pin-configuracion.md).
