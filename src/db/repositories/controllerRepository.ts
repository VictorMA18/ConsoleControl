import { randomUUID } from 'expo-crypto';
import { and, asc, eq } from 'drizzle-orm';

import { db } from '../client';
import { type Controller, controllers, sessionEvents, sessions } from '../schema';

export type SessionControllers = { inUse: Controller[]; available: Controller[] };

export type ReplacementFailure = 'sesion_no_activa' | 'mando_no_asignado' | 'mando_no_disponible';

// Hay una sola sesión abierta por consola, así que los mandos de esa consola en 'en_uso' son los
// de la sesión y los 'operativo' son los libres.
export async function getSessionControllers(sessionId: string): Promise<SessionControllers> {
  const session = db.select().from(sessions).where(eq(sessions.id, sessionId)).get();
  if (!session) {
    return { inUse: [], available: [] };
  }
  const all = db
    .select()
    .from(controllers)
    .where(eq(controllers.consoleId, session.consoleId))
    .orderBy(asc(controllers.label))
    .all();
  return {
    inUse: all.filter((controller) => controller.status === 'en_uso'),
    available: all.filter((controller) => controller.status === 'operativo'),
  };
}

// Sustituye un mando de una sesión activa (HU-015) en una sola transacción: el anterior queda
// 'averiado', el nuevo 'en_uso' y se registra el evento. La sesión no se escribe, así que el
// cronómetro y el monto siguen igual. Se valida antes de escribir; si algo falla, no cambia nada.
export async function replaceSessionController(
  sessionId: string,
  oldControllerId: string,
  newControllerId: string,
  now: number,
): Promise<ReplacementFailure | undefined> {
  return db.transaction((tx) => {
    const session = tx
      .select()
      .from(sessions)
      .where(and(eq(sessions.id, sessionId), eq(sessions.status, 'activa')))
      .get();
    if (!session) {
      return 'sesion_no_activa';
    }
    const find = (id: string, status: Controller['status']) =>
      tx
        .select()
        .from(controllers)
        .where(
          and(
            eq(controllers.id, id),
            eq(controllers.consoleId, session.consoleId),
            eq(controllers.status, status),
          ),
        )
        .get();
    if (!find(oldControllerId, 'en_uso')) {
      return 'mando_no_asignado';
    }
    if (!find(newControllerId, 'operativo')) {
      return 'mando_no_disponible';
    }

    tx.update(controllers)
      .set({ status: 'averiado' })
      .where(eq(controllers.id, oldControllerId))
      .run();
    tx.update(controllers)
      .set({ status: 'en_uso' })
      .where(eq(controllers.id, newControllerId))
      .run();
    tx.insert(sessionEvents)
      .values({
        id: randomUUID(),
        sessionId,
        type: 'sustitucion_mando',
        oldControllerId,
        newControllerId,
        occurredAt: now,
      })
      .run();
    return undefined;
  });
}
