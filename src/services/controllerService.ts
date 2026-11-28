import {
  getSessionControllers,
  type ReplacementFailure,
  replaceSessionController,
  type SessionControllers,
} from '../db/repositories/controllerRepository';

export type { SessionControllers };

export type ReplaceControllerResult =
  { ok: true } | { ok: false; reason: ReplacementFailure; message: string };

const MESSAGES: Record<ReplacementFailure, string> = {
  sesion_no_activa: 'La sesión ya no está activa',
  mando_no_asignado: 'Ese mando no está asignado a esta sesión',
  mando_no_disponible: 'El mando elegido no está disponible en esta consola',
};

// Mandos prestados a una sesión y mandos libres de su consola (HU-015).
export async function listSessionControllers(sessionId: string): Promise<SessionControllers> {
  return getSessionControllers(sessionId);
}

// Cambia un mando averiado sin reiniciar la sesión (HU-015).
export async function replaceController(
  sessionId: string,
  oldControllerId: string,
  newControllerId: string,
  now: number = Date.now(),
): Promise<ReplaceControllerResult> {
  const reason = await replaceSessionController(sessionId, oldControllerId, newControllerId, now);
  return reason ? { ok: false, reason, message: MESSAGES[reason] } : { ok: true };
}
