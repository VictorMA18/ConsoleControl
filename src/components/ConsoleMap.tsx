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

const COLUMNS = 5;
const LEGEND_COLUMNS = 2;

// Parte la lista en filas del mismo largo; la última se completa con huecos (null) para que sus
// celdas tengan el mismo ancho que las de arriba.
function toRows<T>(list: readonly T[], size: number): (T | null)[][] {
  const rows: (T | null)[][] = [];
  for (let i = 0; i < list.length; i += size) {
    const row: (T | null)[] = list.slice(i, i + size);
    while (row.length < size) {
      row.push(null);
    }
    rows.push(row);
  }
  return rows;
}

// «Estado de las consolas» (T14 y T21, elegido por VN; antes «Mapa del local»): una celda por consola, en el orden del muro, con el color,
// el ícono y el número de su estado; tocarla abre lo mismo que su tarjeta. Debajo, la leyenda con
// el conteo de cada estado, para no depender solo del color. Grilla (T21): filas de 5 columnas
// iguales y la leyenda en 2 columnas alineadas, con el número a la derecha.
export function ConsoleMap({ items, onOpen }: Props) {
  const counts = countByState(items.map((item) => item.state));
  return (
    <View className="gap-4 rounded-2xl border border-border bg-card p-4">
      <View className="gap-2">
        {toRows(items, COLUMNS).map((row, r) => (
          <View key={r} testID={`mapa-fila-${r}`} className="flex-row gap-2">
            {row.map((item, c) => {
              if (!item) {
                return (
                  <View
                    key={`vacia-${c}`}
                    testID={`mapa-vacia-${c}`}
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                    className="h-14 flex-1"
                  />
                );
              }
              const style = CARD_STATE_STYLES[item.state];
              // PressableScale pone la clase en su vista interna: la columna la da este
              // contenedor, para que las cinco celdas tengan el mismo ancho.
              return (
                <View key={item.consoleId} className="flex-1">
                  <PressableScale
                    testID={`mapa-${item.consoleId}`}
                    accessibilityRole="button"
                    accessibilityLabel={`${item.name}, ${style.label}`}
                    onPress={() => onOpen(item)}
                    // 56 dp de alto: más que los 48 dp mínimos para tocarla con el dedo.
                    className={cn(
                      'h-14 items-center justify-center gap-0.5 rounded-xl',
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
                </View>
              );
            })}
          </View>
        ))}
      </View>

      <View className="gap-2 border-t border-border pt-4">
        {toRows(counts, LEGEND_COLUMNS).map((row, r) => (
          <View key={r} testID={`leyenda-fila-${r}`} className="flex-row gap-6">
            {row.map((entry, c) => {
              if (!entry) {
                return <View key={`vacia-${c}`} className="flex-1" />;
              }
              const [state, total] = entry;
              const style = CARD_STATE_STYLES[state];
              return (
                <View
                  key={state}
                  testID={`leyenda-${state}`}
                  accessibilityLabel={`${total} ${style.label}`}
                  className="flex-1 flex-row items-center gap-2"
                >
                  <Icon
                    as={STATE_ICONS[state]}
                    size={14}
                    strokeWidth={2.5}
                    className={style.tone}
                  />
                  <Text
                    numberOfLines={1}
                    className="flex-1 text-sm font-semibold text-muted-foreground"
                  >
                    {style.label}
                  </Text>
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
        ))}
      </View>
    </View>
  );
}
