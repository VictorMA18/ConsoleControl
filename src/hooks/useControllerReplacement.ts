import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { listSessionControllers, replaceController } from '../services/controllerService';
import { consolesQueryKey } from './useConsoles';
import { equipmentQueryKey } from './useEquipment';

export const sessionControllersQueryKey = (id: string) => ['sessions', 'controllers', id] as const;

// Mandos de la sesión y mandos libres de su consola (HU-015).
export function useSessionControllers(sessionId: string) {
  return useQuery({
    queryKey: sessionControllersQueryKey(sessionId),
    queryFn: () => listSessionControllers(sessionId),
  });
}

// Cambia un mando averiado. También si se rechaza se vuelve a leer, porque significa que la lista
// que se veía ya no era la vigente; el semáforo y el stock del muro cambian con los mandos.
export function useReplaceController(sessionId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ oldId, newId }: { oldId: string; newId: string }) =>
      replaceController(sessionId, oldId, newId),
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: sessionControllersQueryKey(sessionId) }),
        queryClient.invalidateQueries({ queryKey: equipmentQueryKey }),
        queryClient.invalidateQueries({ queryKey: consolesQueryKey }),
      ]);
    },
  });
}
