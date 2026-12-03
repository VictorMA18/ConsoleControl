# Errores de las pruebas en el local

Una ficha por error. Orden por severidad; cada error se corrige en su rama `fix/ERR-00X-…` y su PR.

## ERR-001 · APK muestra «Sin nube» y nunca «Pendiente»

- **Historia:** HU-008
- **Severidad:** alta
- **Dispositivo:** celular de VN, APK de EAS (build `9bb9ce18`)
- **Pasos para reproducir:**
  1. Instalar el APK generado con `eas build -p android --profile preview`.
  2. Abrir el muro con internet.
- **Resultado esperado:** indicador de nube conectada, o «Pendiente (N)» si hay registros por subir.
- **Resultado obtenido:** «Sin nube» siempre.
- **Evidencia:** observación de VN (02/12/2026).
- **Causa:** `getRemoteStore()` (`src/sync/remote.ts`) devuelve `null` sin `EXPO_PUBLIC_SUPABASE_URL` ni `EXPO_PUBLIC_SUPABASE_ANON_KEY`. El `.env` está en `.gitignore`, así que EAS compiló sin ellas, y el indicador evalúa «sin configurar» antes que «pendiente» (`src/stores/syncStore.ts`).
- **Corrección:** sin cambios de código. Variables subidas al entorno `preview` de EAS y APK nuevo (`8cd513bb`). Pasos en `docs/qa/generar-apk.md`.
- **Estado:** corregido. VN confirmó el 02/12/2026 con el APK `8cd513bb` que por ahora todo funciona correctamente.
