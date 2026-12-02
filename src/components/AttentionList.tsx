import { ChevronRight, CircleCheck } from 'lucide-react-native';
import { View } from 'react-native';

import type { AttentionItem } from '../services/attention';
import { CARD_STATE_STYLES } from '../utils/cardState';
import { cn } from '../utils/cn';
import { PressableScale } from './PressableScale';
import { STATE_ICONS } from './stateIcons';
import { Icon } from './ui/icon';
import { Text } from './ui/text';

type Props = {
  items: AttentionItem[];
  onOpen: (item: AttentionItem) => void;
};

// Consolas que piden atención en la pestaña Resumen, de la más urgente a la menos. Cada fila dice
// el estado con texto e ícono (no solo con color) y lleva directo al cobro de la sesión.
export function AttentionList({ items, onOpen }: Props) {
  if (items.length === 0) {
    return (
      <View className="flex-row items-center gap-3 rounded-2xl border border-border bg-card p-4">
        <Icon as={CircleCheck} size={22} className="text-available-tone" />
        <Text className="flex-1 text-base font-bold">Ninguna consola necesita atención</Text>
      </View>
    );
  }
  return (
    <View className="gap-2">
      {items.map((item) => {
        const style = CARD_STATE_STYLES[item.state];
        const action = item.state === 'por_cobrar' ? 'Cobrar' : 'Ver';
        return (
          <PressableScale
            key={item.consoleId}
            testID={`atencion-${item.consoleId}`}
            accessibilityRole="button"
            accessibilityLabel={`${item.consoleName}, ${style.label}. ${action}`}
            onPress={() => onOpen(item)}
            className={cn(
              'min-h-14 flex-row items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3',
              item.state === 'por_cobrar' ? 'border-pending' : 'border-warning',
            )}
          >
            <View className={cn('h-10 w-10 items-center justify-center rounded-xl', style.soft)}>
              <Icon as={STATE_ICONS[item.state]} size={20} className={style.tone} />
            </View>
            <View className="flex-1">
              <Text numberOfLines={1} className="text-lg font-extrabold">
                {item.consoleName}
              </Text>
              <Text className={cn('text-sm font-bold', style.tone)}>{style.label}</Text>
            </View>
            <Text className="text-base font-extrabold">{action}</Text>
            <Icon as={ChevronRight} size={20} className="text-muted-foreground" />
          </PressableScale>
        );
      })}
    </View>
  );
}
