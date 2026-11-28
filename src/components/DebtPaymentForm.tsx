import { useState } from 'react';
import { View } from 'react-native';

import { DEBT_PAYMENT_METHODS, type DebtPaymentMethod } from '../db/schema/enums';
import { parseTendered } from '../services/change';
import { applyPayment } from '../services/credit';
import { PAYMENT_METHOD_LABELS } from '../utils/paymentLabels';
import { ChoiceButton } from './ChoiceButton';
import { Section } from './Section';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Text } from './ui/text';

type Props = {
  balanceCents: number;
  isPending: boolean;
  error: string | null;
  onSubmit: (payment: { method: DebtPaymentMethod; amountCents: number }) => void;
};

// «Registrar pago» (HU-011): un abono parcial o total, nunca por encima del saldo.
export function DebtPaymentForm({ balanceCents, isPending, error, onSubmit }: Props) {
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<DebtPaymentMethod | null>(null);
  const amountCents = parseTendered(amount);
  const valid = applyPayment(balanceCents, amountCents).ok;
  const problem = amountCents > balanceCents ? 'El abono no puede superar el saldo' : error;

  return (
    <Section title="Registrar pago">
      <View className="flex-row items-center rounded-2xl border border-input bg-raised px-4">
        <Text className="text-2xl font-bold text-muted-foreground">S/</Text>
        <Input
          testID="monto-abono"
          accessibilityLabel="Monto del abono"
          keyboardType="decimal-pad"
          value={amount}
          onChangeText={setAmount}
          placeholder="0.00"
          maxLength={9}
          className="h-16 flex-1 border-0 bg-transparent px-3 text-3xl font-extrabold"
        />
      </View>
      <Button
        testID="abono-total"
        variant="outline"
        onPress={() => setAmount((balanceCents / 100).toFixed(2))}
        className="rounded-2xl"
      >
        <Text className="font-bold">Pagar todo</Text>
      </Button>
      <View className="flex-row gap-2">
        {DEBT_PAYMENT_METHODS.map((option) => (
          <View key={option} className="flex-1">
            <ChoiceButton
              testID={`abono-${option}`}
              label={PAYMENT_METHOD_LABELS[option]}
              selected={method === option}
              onPress={() => setMethod(option)}
            />
          </View>
        ))}
      </View>
      {problem ? (
        <Text accessibilityRole="alert" className="text-base font-bold text-playing-tone">
          {problem}
        </Text>
      ) : null}
      <Button
        testID="registrar-abono"
        size="lg"
        disabled={!valid || !method || isPending}
        onPress={() => {
          if (method) {
            onSubmit({ method, amountCents });
            setAmount('');
          }
        }}
        className="h-16 rounded-2xl"
      >
        <Text className="text-xl font-bold">Registrar pago</Text>
      </Button>
    </Section>
  );
}
