import { type AttentionItem, getAttentionItems } from '../services/attention';
import { useActiveSessions } from './useActiveSessions';
import { useConsoles } from './useConsoles';
import { useNow } from './useNow';
import { usePendingSessions } from './usePendingSessions';

// Consolas que piden atención en la pestaña Resumen, recalculadas cada segundo como las tarjetas
// del muro.
export function useAttention(): AttentionItem[] {
  const now = useNow();
  const { data: consoles } = useConsoles();
  const { data: sessions } = useActiveSessions();
  const { data: pending } = usePendingSessions();
  return getAttentionItems(consoles ?? [], [...(sessions ?? []), ...(pending ?? [])], now);
}
