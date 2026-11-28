import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { addGame, listCatalog, removeGame } from '../services/gameService';

export const catalogQueryKey = ['catalog'] as const;

export function useCatalog() {
  return useQuery({ queryKey: catalogQueryKey, queryFn: listCatalog });
}

export function useAddGame() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: addGame,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: catalogQueryKey }),
  });
}

export function useRemoveGame() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removeGame,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: catalogQueryKey }),
  });
}
