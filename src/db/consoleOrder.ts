import { asc, sql } from 'drizzle-orm';

import { consoles } from './schema';

// Orden de las consolas por su número («MAQ #2» antes que «MAQ #10»): primero el largo del
// nombre y luego el texto. Con 15 consolas el orden alfabético las mezclaría.
export const byConsoleName = [asc(sql`length(${consoles.name})`), asc(consoles.name)] as const;
