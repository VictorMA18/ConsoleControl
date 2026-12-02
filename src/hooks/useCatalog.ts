import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { GameInput } from '../schemas/game';
import { addGame, editGame, listCatalog, removeGame } from '../services/gameService';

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

export function useEditGame() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: GameInput }) => editGame(id, input),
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
