import { useQuery } from '@tanstack/react-query';

import { getSettings } from '../services/settingsService';

export const settingsQueryKey = ['settings'] as const;

// Reglas configurables (HU-013). Quien las usa decide qué mostrar mientras se leen.
export function useSettings() {
  return useQuery({ queryKey: settingsQueryKey, queryFn: getSettings });
}
