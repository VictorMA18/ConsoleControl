import { randomUUID } from 'expo-crypto';

import { normalizeText } from '../utils/normalizeText';
import type { Database } from './client';
import { consoles, controllers, gameConsoles, games, rates } from './schema';
import { seedConsoles, seedControllers, seedGames, seedRates } from './seedData';

// Carga los datos iniciales solo en las tablas vacías, así no duplica datos ni pisa cambios
// que el administrador haya hecho después del primer arranque. Las tarifas se revisan aparte:
// la migración 0001 vacía la tabla al cambiar al cobro por bloques (T13).
export function seedDatabase(db: Database): void {
  const hasConsoles = db.select({ id: consoles.id }).from(consoles).limit(1).all().length > 0;
  const hasRates = db.select({ id: rates.id }).from(rates).limit(1).all().length > 0;
  if (!hasConsoles || !hasRates) {
    db.transaction((tx) => {
      if (!hasConsoles) {
        tx.insert(consoles).values(seedConsoles).run();
        tx.insert(controllers).values(seedControllers).run();
      }
      if (!hasRates) {
        tx.insert(rates).values(seedRates).run();
      }
    });
  }
  seedExampleGames(db);
}

// Juegos de ejemplo del catálogo (HU-016), solo si nunca hubo ninguno (los quitados siguen en la
// tabla, así que no vuelven). En un dispositivo ya instalado se enlazan las consolas que existan.
function seedExampleGames(db: Database): void {
  if (db.select({ id: games.id }).from(games).limit(1).all().length > 0) {
    return;
  }
  const existing = new Set(
    db
      .select({ id: consoles.id })
      .from(consoles)
      .all()
      .map((row) => row.id),
  );

  db.transaction((tx) => {
    for (const game of seedGames) {
      const consoleIds = game.consoleIds.filter((id) => existing.has(id));
      if (consoleIds.length === 0) {
        continue;
      }
      tx.insert(games)
        .values({ id: game.id, name: game.name, searchName: normalizeText(game.name) })
        .run();
      tx.insert(gameConsoles)
        .values(consoleIds.map((consoleId) => ({ id: randomUUID(), gameId: game.id, consoleId })))
        .run();
    }
  });
}
