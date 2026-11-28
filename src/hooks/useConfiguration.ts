import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { ConfigurationInput } from '../schemas/settings';
import { listRates, saveConfiguration } from '../services/settingsService';

export function useAllRates() {
  return useQuery({ queryKey: ['rates', 'all'], queryFn: listRates });
}

// Guardar cambia precios y umbrales que usan el muro, la caja y la salud: se vuelve a leer todo.
export function useSaveConfiguration() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ConfigurationInput) => saveConfiguration(input),
    onSuccess: async (result) => {
      if (result.ok) {
        await queryClient.invalidateQueries();
      }
    },
  });
}
