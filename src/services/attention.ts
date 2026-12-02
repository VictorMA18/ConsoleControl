import type { ConsoleStatus } from '../db/schema/enums';
import { cardState, type CardState } from '../utils/cardState';
import { type AlertableSession, getSessionAlertState } from './sessionAlerts';

export type AttentionState = Extract<CardState, 'por_cobrar' | 'tiempo_cumplido' | 'por_terminar'>;

export type AttentionItem = {
  consoleId: string;
  consoleName: string;
  sessionId: string;
  state: AttentionState;
};

// De más a menos urgente: dinero por cobrar con la consola ocupada, tiempo ya cumplido y, por
// último, el que está por terminar.
const URGENCY: AttentionState[] = ['por_cobrar', 'tiempo_cumplido', 'por_terminar'];

type AttentionConsole = { id: string; name: string; status: ConsoleStatus };
type AttentionSession = AlertableSession & { id: string; consoleId: string };

// Consolas de la pestaña Resumen que piden atención (S5): las que esperan su cobro, con el tiempo
// cumplido o por terminar. Cada una lleva la sesión a la que se entra para cobrarla.
export function getAttentionItems(
  consoles: readonly AttentionConsole[],
  sessions: readonly AttentionSession[],
  now: number,
): AttentionItem[] {
  const byConsole = new Map(sessions.map((s) => [s.consoleId, s]));
  const items: AttentionItem[] = [];
  for (const console of consoles) {
    const session = byConsole.get(console.id);
    if (!session) {
      continue;
    }
    const state = cardState(console.status, getSessionAlertState(session, now));
    if ((URGENCY as CardState[]).includes(state)) {
      items.push({
        consoleId: console.id,
        consoleName: console.name,
        sessionId: session.id,
        state: state as AttentionState,
      });
    }
  }
  // sort es estable: dentro de un mismo estado se conserva el orden de las consolas.
  return items.sort((a, b) => URGENCY.indexOf(a.state) - URGENCY.indexOf(b.state));
}
