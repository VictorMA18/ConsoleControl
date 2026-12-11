import { useQuery } from '@tanstack/react-query';

import { getSessionDetail } from '../services/sessionService';

export const sessionDetailQueryKey = (id: string) => ['sessions', 'detail', id] as const;

// Una sesión con el nombre y tipo de su consola, para la pantalla de cobro (HU-005).
export function useSessionDetail(id: string | undefined) {
  return useQuery({
    queryKey: sessionDetailQueryKey(id ?? ''),
    // React Query no admite `undefined`: una sesión que no existe se devuelve como `null`.
    queryFn: async () => (await getSessionDetail(id as string)) ?? null,
    enabled: Boolean(id),
  });
}
