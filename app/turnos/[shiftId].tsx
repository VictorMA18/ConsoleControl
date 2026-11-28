import { useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';

import { FormScrollView } from '../../src/components/FormScrollView';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Section } from '../../src/components/Section';
import { StateView } from '../../src/components/StateView';
import { Icon } from '../../src/components/ui/icon';
import { Text } from '../../src/components/ui/text';
import { useShiftDetail } from '../../src/hooks/useShift';
import { cn } from '../../src/utils/cn';
import { formatDateTime, formatTime } from '../../src/utils/formatDateTime';
import { formatMoney, formatSignedMoney } from '../../src/utils/formatMoney';
import { PAYMENT_METHOD_LABELS } from '../../src/utils/paymentLabels';
import { BALANCE_LABELS, BALANCE_LOOK } from '../../src/utils/shiftBalance';

function Row({ label, cents, testID }: { label: string; cents: number; testID?: string }) {
  return (
    <View className="flex-row items-center justify-between gap-3 border-t border-border pt-3">
      <Text className="shrink text-base font-semibold">{label}</Text>
      <Text
        testID={testID}
        className="text-base font-bold"
        style={{ fontVariant: ['tabular-nums'] }}
      >
        {formatMoney(cents)}
      </Text>
    </View>
  );
}

// Detalle de un turno cerrado (HU-007): su arqueo, cada cobro y cada abono. Solo lectura (RN-05).
export default function ShiftScreen() {
  const { shiftId } = useLocalSearchParams<{ shiftId: string }>();
  const router = useRouter();
  const { data, isPending } = useShiftDetail(shiftId);

  if (isPending) {
    return <StateView kind="loading" />;
  }
  if (!data) {
    return <StateView kind="error" message="El turno no existe." />;
  }

  const { shift, payments, customerPayments } = data;
  const look = BALANCE_LOOK[shift.balance ?? 'conforme'];
  const cashCents = shift.cashCents ?? 0;
  const digitalCents = shift.digitalCents ?? 0;

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader
        title="Turno cerrado"
        subtitle={`${formatDateTime(shift.openedAt)} a ${formatDateTime(shift.closedAt ?? shift.openedAt)}`}
        onBack={() => router.back()}
      />
      <FormScrollView insetBottom>
        <Section title="Resumen">
          <View className="gap-1">
            <Text className="text-sm font-bold text-muted-foreground">Total del turno</Text>
            <Text
              testID="turno-total"
              className="text-4xl font-extrabold tracking-tight"
              style={{ fontVariant: ['tabular-nums'] }}
            >
              {formatMoney(cashCents + digitalCents)}
            </Text>
          </View>
          <Row label="Efectivo" cents={cashCents} />
          <Row label="Yape y Plin" cents={digitalCents} />
          <Row
            testID="turno-fiado"
            label="Fiado (no entra en el total)"
            cents={shift.creditCents ?? 0}
          />
        </Section>

        <Section title="Arqueo de efectivo">
          <Row testID="turno-contado" label="Contado" cents={shift.countedCashCents ?? 0} />
          <View className={cn('flex-row items-center gap-3 rounded-2xl px-4 py-3', look.box)}>
            <Icon as={look.icon} size={24} className={look.tone} />
            <Text className={cn('flex-1 text-lg font-extrabold', look.tone)}>
              {shift.balance ? BALANCE_LABELS[shift.balance] : ''}
            </Text>
            <Text
              testID="turno-diferencia"
              className={cn('text-lg font-extrabold', look.tone)}
              style={{ fontVariant: ['tabular-nums'] }}
            >
              {formatSignedMoney(shift.differenceCents ?? 0)}
            </Text>
          </View>
        </Section>

        <Section title="Cobros" trailing={`${payments.length}`}>
          {payments.length === 0 ? (
            <Text className="text-base text-muted-foreground">Sin cobros de sesiones.</Text>
          ) : (
            payments.map((payment) => (
              <Row
                key={payment.id}
                label={`${formatTime(payment.createdAt)} · ${payment.consoleName} · ${PAYMENT_METHOD_LABELS[payment.method]}${payment.customerName ? ` · ${payment.customerName}` : ''}`}
                cents={payment.amountCents}
              />
            ))
          )}
        </Section>

        {customerPayments.length > 0 ? (
          <Section title="Abonos de fiados" trailing={`${customerPayments.length}`}>
            {customerPayments.map((payment) => (
              <Row
                key={payment.id}
                label={`${formatTime(payment.createdAt)} · ${payment.customerName} · ${PAYMENT_METHOD_LABELS[payment.method]}`}
                cents={payment.amountCents}
              />
            ))}
          </Section>
        ) : null}
      </FormScrollView>
    </View>
  );
}
