import { View } from 'react-native';

import { type ConsoleMapItem, countByState } from '../services/consoleMap';
import { CARD_STATE_STYLES } from '../utils/cardState';
import { cn } from '../utils/cn';
import { PressableScale } from './PressableScale';
import { STATE_ICONS } from './stateIcons';
import { Icon } from './ui/icon';
import { Text } from './ui/text';

type Props = {
  items: ConsoleMapItem[];
  onOpen: (item: ConsoleMapItem) => void;
};

// «Mapa del local» (T14, elegido por VN): una celda por consola, en el orden del muro, con el color,
// el ícono y el número de su estado; tocarla abre lo mismo que su tarjeta. Debajo, la leyenda con
// el conteo de cada estado, para no depender solo del color.
export function ConsoleMap({ items, onOpen }: Props) {
  const counts = countByState(items.map((item) => item.state));
  return (
    <View className="gap-4 rounded-2xl border border-border bg-card p-4">
      <View className="flex-row flex-wrap gap-2">
        {items.map((item) => {
          const style = CARD_STATE_STYLES[item.state];
          return (
            <PressableScale
              key={item.consoleId}
              testID={`mapa-${item.consoleId}`}
              accessibilityRole="button"
              accessibilityLabel={`${item.name}, ${style.label}`}
              onPress={() => onOpen(item)}
              // 5 por fila: (100% − 4 espacios de 8 dp) / 5, y al menos 48 dp de alto para tocarla.
              className={cn(
                'h-14 basis-[17.6%] grow items-center justify-center gap-0.5 rounded-xl',
                style.band,
              )}
            >
              <Icon
                as={STATE_ICONS[item.state]}
                size={16}
                strokeWidth={2.5}
                className={style.onBand}
              />
              <Text
                numberOfLines={1}
                className={cn('text-sm font-extrabold', style.onBand)}
                style={{ fontVariant: ['tabular-nums'] }}
              >
                {item.short}
              </Text>
            </PressableScale>
          );
        })}
      </View>

      <View className="flex-row flex-wrap gap-x-4 gap-y-2">
        {counts.map(([state, total]) => {
          const style = CARD_STATE_STYLES[state];
          return (
            <View
              key={state}
              testID={`leyenda-${state}`}
              accessibilityLabel={`${total} ${style.label}`}
              className="flex-row items-center gap-1.5"
            >
              <Icon as={STATE_ICONS[state]} size={14} strokeWidth={2.5} className={style.tone} />
              <Text className="text-sm font-semibold text-muted-foreground">{style.label}</Text>
              <Text
                className={cn('text-sm font-extrabold', total === 0 && 'text-muted-foreground')}
                style={{ fontVariant: ['tabular-nums'] }}
              >
                {total}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}
