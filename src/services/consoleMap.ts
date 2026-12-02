import type { ConsoleStatus } from '../db/schema/enums';
import { CARD_STATE_ORDER, cardState, type CardState } from '../utils/cardState';
import { type AlertableSession, getSessionAlertState } from './sessionAlerts';

export type ConsoleMapItem = {
  consoleId: string;
  name: string;
  // Lo que cabe en la celda: el número de la máquina («MAQ #3» → «3»).
  short: string;
  state: CardState;
  sessionId: string | null;
};

type MapConsole = { id: string; name: string; status: ConsoleStatus };
type MapSession = AlertableSession & { id: string; consoleId: string };

// «Estado de las consolas» de la pestaña Resumen (T14): cada consola, en el orden del muro, con el mismo
// estado que su tarjeta y la sesión que tiene, si tiene.
export function getConsoleMap(
  consoles: readonly MapConsole[],
  sessions: readonly MapSession[],
  now: number,
): ConsoleMapItem[] {
  const byConsole = new Map(sessions.map((s) => [s.consoleId, s]));
  return consoles.map((console) => {
    const session = byConsole.get(console.id);
    return {
      consoleId: console.id,
      name: console.name,
      short: /#\s*(\d+)\s*$/.exec(console.name)?.[1] ?? console.name,
      state: cardState(console.status, session ? getSessionAlertState(session, now) : null),
      sessionId: session?.id ?? null,
    };
  });
}

// Conteo de cada estado para la leyenda, con los ceros, en el orden de siempre.
export function countByState(states: readonly CardState[]): [CardState, number][] {
  return CARD_STATE_ORDER.map((state) => [state, states.filter((s) => s === state).length]);
}
