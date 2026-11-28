import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { getCustomerDetail, listCustomers, registerDebtPayment } from '../services/customerService';
import { shiftQueryKey } from './useShift';

export const customersQueryKey = ['customers'] as const;

// Clientes con su saldo (HU-011).
export function useCustomers() {
  return useQuery({ queryKey: [...customersQueryKey, 'list'], queryFn: listCustomers });
}

export function useCustomer(id: string) {
  return useQuery({
    queryKey: [...customersQueryKey, 'detail', id],
    queryFn: () => getCustomerDetail(id),
  });
}

// Un abono cambia el saldo del cliente y los ingresos del turno.
export function useRegisterDebtPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: registerDebtPayment,
    onSuccess: async (result) => {
      if (result.ok) {
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: customersQueryKey }),
          queryClient.invalidateQueries({ queryKey: shiftQueryKey }),
        ]);
      }
    },
  });
}
