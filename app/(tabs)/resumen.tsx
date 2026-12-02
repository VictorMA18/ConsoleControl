import { ChevronRight, Wallet, Wrench, type LucideIcon } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { AttentionList } from '../../src/components/AttentionList';
import { HealthOverview } from '../../src/components/HealthOverview';
import { PressableScale } from '../../src/components/PressableScale';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Icon } from '../../src/components/ui/icon';
import { Text } from '../../src/components/ui/text';
import { WallSummary } from '../../src/components/WallSummary';
import { useAttention } from '../../src/hooks/useAttention';
import { useCardStates } from '../../src/hooks/useCardStates';
import { useCustomers } from '../../src/hooks/useCustomers';
import { useEquipment } from '../../src/hooks/useEquipment';
import { useMaintenanceStatus } from '../../src/hooks/useMaintenance';
import { usePressOnce } from '../../src/hooks/usePressOnce';
import { useShiftOverview } from '../../src/hooks/useShift';
import { type AttentionItem } from '../../src/services/attention';
import { calculateBalance } from '../../src/services/balance';
import { consoleLight, controllerLight } from '../../src/services/health';
import { cn } from '../../src/utils/cn';
import { formatMoney } from '../../src/utils/formatMoney';

// Resumen del local, ordenado por urgencia (S5 de la Fase 4): primero lo que pide atención, luego
// el dinero del turno, el conteo de consolas por estado y la salud de los equipos. Cada bloque lleva
// a la pestaña donde se resuelve.
export default function SummaryScreen() {
  const router = useRouter();
  const once = usePressOnce();
  const states = useCardStates();
  const attention = useAttention();
  const { data: overview } = useShiftOverview();
  const { data: customers } = useCustomers();
  const { data: equipment } = useEquipment();
  const maintenanceDue = useMaintenanceStatus().filter((m) => m.due).length;

  const balance = calculateBalance(
    [...(overview?.payments ?? []), ...(overview?.customerPayments ?? [])],
    0,
  );
  const sessionCount = new Set((overview?.payments ?? []).map((p) => p.sessionId)).size;
  const owedCents = (customers ?? []).reduce((total, c) => total + c.balanceCents, 0);
  const lights = (equipment ?? []).flatMap((c) => [
    consoleLight(c.status),
    ...c.controllers.map((m) => controllerLight(m.status)),
  ]);

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader
        title="Resumen"
        subtitle={
          attention.length > 0
            ? `${attention.length} ${attention.length === 1 ? 'consola pide' : 'consolas piden'} atención`
            : 'Todo en orden'
        }
      />
      <ScrollView contentContainerClassName="gap-5 p-4 pb-8">
        <Block title="Necesita atención">
          <AttentionList
            items={attention}
            onOpen={once((item: AttentionItem) =>
              router.push({
                pathname: '/cobro/[sessionId]',
                params: { sessionId: item.sessionId },
              }),
            )}
          />
        </Block>

        <Block title="Dinero del turno">
          <LinkCard
            testID="resumen-total"
            icon={Wallet}
            title={overview?.shift ? formatMoney(balance.totalCents) : 'Sin turno abierto'}
            hint={
              overview?.shift
                ? `${sessionCount === 1 ? '1 sesión cobrada' : `${sessionCount} sesiones cobradas`} · ver Caja`
                : 'El próximo cobro abre un turno'
            }
            onPress={once(() => router.push('/caja'))}
          />
          <View className="flex-row gap-3">
            <MoneyTile
              testID="resumen-efectivo"
              label="Efectivo esperado"
              cents={balance.cashCents}
              onPress={once(() => router.push('/caja'))}
            />
            <MoneyTile
              testID="resumen-fiados"
              label="Fiados por cobrar"
              cents={owedCents}
              onPress={once(() => router.push('/clientes'))}
            />
          </View>
        </Block>

        <Block title="Consolas por estado">
          <WallSummary states={states} />
        </Block>

        <Block title="Salud y mantenimiento">
          <HealthOverview lights={lights} />
          {maintenanceDue > 0 ? (
            <LinkCard
              icon={Wrench}
              warn
              title={
                maintenanceDue === 1
                  ? '1 mantenimiento pendiente'
                  : `${maintenanceDue} mantenimientos pendientes`
              }
              hint="Ver en Salud"
              onPress={once(() => router.push('/salud'))}
            />
          ) : null}
        </Block>
      </ScrollView>
    </View>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="gap-3">
      <Text accessibilityRole="header" className="px-1 text-base font-extrabold">
        {title}
      </Text>
      {children}
    </View>
  );
}

function LinkCard({
  testID,
  icon,
  title,
  hint,
  warn,
  onPress,
}: {
  testID?: string;
  icon: LucideIcon;
  title: string;
  hint: string;
  warn?: boolean;
  onPress: () => void;
}) {
  return (
    <PressableScale
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${hint}`}
      onPress={onPress}
      className="flex-row items-center gap-3 rounded-2xl border border-border bg-card p-4"
    >
      <View
        className={
          warn
            ? 'h-11 w-11 items-center justify-center rounded-xl bg-warning-soft'
            : 'h-11 w-11 items-center justify-center rounded-xl bg-secondary'
        }
      >
        <Icon as={icon} size={22} className={warn ? 'text-warning-tone' : 'text-foreground'} />
      </View>
      <View className="flex-1">
        <Text
          className="text-xl font-extrabold"
          style={{ fontVariant: ['tabular-nums'] }}
          numberOfLines={1}
        >
          {title}
        </Text>
        <Text className="text-sm font-semibold text-muted-foreground">{hint}</Text>
      </View>
      <Icon as={ChevronRight} size={20} className="text-muted-foreground" />
    </PressableScale>
  );
}

// Monto del turno en una tarjeta media: la etiqueta arriba y el importe abajo, con acceso directo.
function MoneyTile({
  testID,
  label,
  cents,
  onPress,
}: {
  testID: string;
  label: string;
  cents: number;
  onPress: () => void;
}) {
  return (
    <PressableScale
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${formatMoney(cents)}`}
      onPress={onPress}
      className="min-h-14 flex-1 gap-1 rounded-2xl border border-border bg-card px-4 py-3"
    >
      <Text numberOfLines={1} className="text-xs font-bold text-muted-foreground">
        {label}
      </Text>
      <Text
        className={cn('text-xl font-extrabold', cents === 0 && 'text-muted-foreground')}
        style={{ fontVariant: ['tabular-nums'] }}
      >
        {formatMoney(cents)}
      </Text>
    </PressableScale>
  );
}
