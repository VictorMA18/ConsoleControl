import { z } from 'zod';

// PIN de la pantalla de configuración (HU-013).
export const pinSchema = z.string().regex(/^\d{4}$/, 'El PIN son 4 dígitos');
