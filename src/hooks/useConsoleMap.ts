import { type ConsoleMapItem, getConsoleMap } from '../services/consoleMap';
import { useActiveSessions } from './useActiveSessions';
import { useConsoles } from './useConsoles';
import { useNow } from './useNow';
import { usePendingSessions } from './usePendingSessions';

// «Estado de las consolas» de la pestaña Resumen, recalculado cada segundo como las tarjetas del muro.
export function useConsoleMap(): ConsoleMapItem[] {
  const now = useNow();
  const { data: consoles } = useConsoles();
  const { data: sessions } = useActiveSessions();
  const { data: pending } = usePendingSessions();
  return getConsoleMap(consoles ?? [], [...(sessions ?? []), ...(pending ?? [])], now);
}
