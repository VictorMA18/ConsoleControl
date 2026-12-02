import { z } from 'zod';

import { normalizeText } from '../utils/normalizeText';

export const DUPLICATE_GAME_MESSAGE = 'Ese juego ya está en el catálogo';
export const MISSING_GAME_MESSAGE = 'Ese juego ya no está en el catálogo';

// Alta y edición de un juego del catálogo (HU-016, T23).
export const gameSchema = z.object({
  name: z.string().trim().min(1, 'Escribe el nombre del juego').max(60, 'Máximo 60 caracteres'),
  consoleIds: z.array(z.uuid()).min(1, 'Elige al menos una consola'),
});

export type GameInput = z.infer<typeof gameSchema>;

// El mismo esquema rechazando los nombres que ya están en el catálogo.
export function gameSchemaFor(existingNames: readonly string[]) {
  const taken = new Set(existingNames.map(normalizeText));
  return gameSchema.refine((input) => !taken.has(normalizeText(input.name)), {
    path: ['name'],
    message: DUPLICATE_GAME_MESSAGE,
  });
}
