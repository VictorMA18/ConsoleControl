import { View } from 'react-native';

import type { HealthLight } from '../services/health';
import { cn } from '../utils/cn';
import { HEALTH_LOOK } from './HealthLightBadge';
import { Text } from './ui/text';

type Group = { title: string; lights: HealthLight[] };

const PARTS: { light: HealthLight; label: string; a11y: string }[] = [
  { light: 'verde', label: 'Operativos', a11y: 'operativos' },
  { light: 'ambar', label: 'Revisión', a11y: 'en revisión' },
  { light: 'rojo', label: 'Averiados', a11y: 'averiados' },
];

// Salud de los equipos en la pestaña Resumen (T14): una barra para las consolas y otra para los
// mandos, partidas por el color del semáforo, con el número de cada parte escrito al lado.
export function HealthBars({ groups }: { groups: Group[] }) {
  return (
    <View className="gap-4 rounded-2xl border border-border bg-card p-4">
      {groups.map(({ title, lights }) => {
        const counts = PARTS.map((part) => ({
          ...part,
          total: lights.filter((light) => light === part.light).length,
        }));
        return (
          <View
            key={title}
            accessible
            accessibilityLabel={`${title}: ${counts.map((c) => `${c.total} ${c.a11y}`).join(', ')}`}
            className="gap-2"
          >
            <View className="flex-row items-baseline justify-between">
              <Text className="text-base font-extrabold">{title}</Text>
              <Text
                className="text-sm font-bold text-muted-foreground"
                style={{ fontVariant: ['tabular-nums'] }}
              >
                {lights.length}
              </Text>
            </View>
            <View className="h-3 flex-row gap-0.5 overflow-hidden rounded-full bg-secondary">
              {counts
                .filter((c) => c.total > 0)
                .map((c) => (
                  <View
                    key={c.light}
                    className={cn('h-full', HEALTH_LOOK[c.light].dot)}
                    style={{ flexGrow: c.total }}
                  />
                ))}
            </View>
            <View className="flex-row gap-4">
              {counts.map((c) => (
                <View key={c.light} className="flex-row items-center gap-1.5">
                  <View className={cn('h-2 w-2 rounded-full', HEALTH_LOOK[c.light].dot)} />
                  <Text className="text-sm font-semibold text-muted-foreground">{c.label}</Text>
                  <Text
                    className={cn(
                      'text-sm font-extrabold',
                      c.total === 0 && 'text-muted-foreground',
                    )}
                    style={{ fontVariant: ['tabular-nums'] }}
                  >
                    {c.total}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        );
      })}
    </View>
  );
}
