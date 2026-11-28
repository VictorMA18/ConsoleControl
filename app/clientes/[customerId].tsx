import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { DebtPaymentForm } from '../../src/components/DebtPaymentForm';
import { FormScrollView } from '../../src/components/FormScrollView';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Section } from '../../src/components/Section';
import { StateView } from '../../src/components/StateView';
import { Text } from '../../src/components/ui/text';
import { useCustomer, useRegisterDebtPayment } from '../../src/hooks/useCustomers';
import { formatMoney } from '../../src/utils/formatMoney';
import { PAYMENT_METHOD_LABELS } from '../../src/utils/paymentLabels';

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString([], { day: '2-digit', month: 'short' });
}

function Entry({ label, cents }: { label: string; cents: number }) {
  return (
    <View className="flex-row items-center justify-between border-t border-border pt-3">
      <Text className="text-base font-semibold">{label}</Text>
      <Text className="text-base font-bold" style={{ fontVariant: ['tabular-nums'] }}>
        {formatMoney(cents)}
      </Text>
    </View>
  );
}

// Detalle de un cliente (HU-011): su saldo, «Registrar pago», sus fiados y sus abonos.
export default function CustomerScreen() {
  const { customerId } = useLocalSearchParams<{ customerId: string }>();
  const router = useRouter();
  const { data: customer, isPending } = useCustomer(customerId);
  const register = useRegisterDebtPayment();
  const [error, setError] = useState<string | null>(null);

  if (isPending) {
    return <StateView kind="loading" />;
  }
  if (!customer) {
    return <StateView kind="error" message="El cliente no existe." />;
  }

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader title={customer.name} subtitle="Fiados" onBack={() => router.back()} />
      <FormScrollView insetBottom>
        <View className="gap-1 rounded-3xl border border-border bg-card p-5">
          <Text className="text-sm font-bold text-muted-foreground">Saldo pendiente</Text>
          <Text
            testID="saldo-cliente"
            className="text-5xl font-extrabold tracking-tight"
            style={{ fontVariant: ['tabular-nums'] }}
          >
            {formatMoney(customer.balanceCents)}
          </Text>
        </View>

        {customer.balanceCents > 0 ? (
          <DebtPaymentForm
            balanceCents={customer.balanceCents}
            isPending={register.isPending}
            error={error}
            onSubmit={async (payment) => {
              setError(null);
              const result = await register.mutateAsync({ customerId: customer.id, ...payment });
              if (!result.ok) {
                setError(result.message);
              }
            }}
          />
        ) : null}

        <Section title="Fiados">
          {customer.debts.map((debt) => (
            <Entry key={debt.id} label={formatDate(debt.createdAt)} cents={debt.amountCents} />
          ))}
        </Section>

        <Section title="Abonos">
          {customer.payments.length === 0 ? (
            <Text className="text-base text-muted-foreground">Aún no hay abonos.</Text>
          ) : (
            customer.payments.map((payment) => (
              <Entry
                key={payment.id}
                label={`${formatDate(payment.createdAt)} · ${PAYMENT_METHOD_LABELS[payment.method]}`}
                cents={payment.amountCents}
              />
            ))
          )}
        </Section>
      </FormScrollView>
    </View>
  );
}
