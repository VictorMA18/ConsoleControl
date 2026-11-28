import { useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { FormScrollView } from '../../src/components/FormScrollView';
import { PressableScale } from '../../src/components/PressableScale';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { SearchField } from '../../src/components/SearchField';
import { StateView } from '../../src/components/StateView';
import { Icon } from '../../src/components/ui/icon';
import { Text } from '../../src/components/ui/text';
import { useCustomers } from '../../src/hooks/useCustomers';
import { usePressOnce } from '../../src/hooks/usePressOnce';
import { searchGames } from '../../src/services/gameSearch';
import { cn } from '../../src/utils/cn';
import { formatMoney } from '../../src/utils/formatMoney';

// Cuentas por cobrar (HU-011): cada cliente con lo que debe, primero los que más deben.
export default function CustomersScreen() {
  const router = useRouter();
  const once = usePressOnce();
  const { data: customers, isPending, error } = useCustomers();
  const [query, setQuery] = useState('');
  const results = query.trim() ? searchGames(query, customers ?? []) : (customers ?? []);
  const owed = (customers ?? []).reduce((total, c) => total + c.balanceCents, 0);

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader
        title="Fiados"
        subtitle={`Por cobrar ${formatMoney(owed)}`}
        onBack={() => router.back()}
      />
      <FormScrollView insetBottom>
        <SearchField
          testID="buscar-cliente"
          accessibilityLabel="Nombre o apodo del cliente"
          placeholder="Nombre o apodo"
          value={query}
          onChangeText={setQuery}
        />
        {isPending ? (
          <StateView kind="loading" />
        ) : error ? (
          <StateView kind="error" message="No se pudieron leer los clientes." />
        ) : results.length === 0 ? (
          <StateView
            kind="empty"
            message={query ? `No hay ningún cliente «${query}».` : 'Aún no hay fiados.'}
          />
        ) : (
          results.map((customer) => (
            <PressableScale
              key={customer.id}
              testID={`cliente-${customer.id}`}
              accessibilityRole="button"
              accessibilityLabel={`${customer.name}, debe ${formatMoney(customer.balanceCents)}`}
              onPress={once(() => router.push(`/clientes/${customer.id}`))}
              className="flex-row items-center gap-3 rounded-2xl border border-border bg-card p-4"
            >
              <Text numberOfLines={1} className="flex-1 text-base font-bold">
                {customer.name}
              </Text>
              <Text
                className={cn(
                  'text-lg font-extrabold',
                  customer.balanceCents === 0 && 'text-muted-foreground',
                )}
                style={{ fontVariant: ['tabular-nums'] }}
              >
                {formatMoney(customer.balanceCents)}
              </Text>
              <Icon as={ChevronRight} size={20} className="text-muted-foreground" />
            </PressableScale>
          ))
        )}
      </FormScrollView>
    </View>
  );
}
