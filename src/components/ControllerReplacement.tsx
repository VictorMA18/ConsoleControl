import { Gamepad2, Repeat } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import type { Controller } from '../db/schema';
import { useReplaceController, useSessionControllers } from '../hooks/useControllerReplacement';
import { ConfirmDialog } from './ConfirmDialog';
import { Section } from './Section';
import { Button } from './ui/button';
import { Icon } from './ui/icon';
import { Text } from './ui/text';

// "Cambiar mando" en una sesión activa (HU-015): se elige el mando averiado, después uno libre de
// la misma consola y se confirma. El cronómetro y el monto no cambian.
export function ControllerReplacement({ sessionId }: { sessionId: string }) {
  const { data } = useSessionControllers(sessionId);
  const replaceController = useReplaceController(sessionId);
  const [broken, setBroken] = useState<Controller | null>(null);
  const [replacement, setReplacement] = useState<Controller | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!data || data.inUse.length === 0) {
    return null;
  }

  function choose(controller: Controller) {
    setError(null);
    setBroken(broken?.id === controller.id ? null : controller);
  }

  async function confirm() {
    if (!broken || !replacement) {
      return;
    }
    const ids = { oldId: broken.id, newId: replacement.id };
    setReplacement(null);
    setBroken(null);
    const result = await replaceController.mutateAsync(ids);
    if (!result.ok) {
      setError(result.message);
    }
  }

  return (
    <Section title="Mandos" trailing={`${data.inUse.length} en uso`}>
      {data.inUse.map((controller) => (
        <View key={controller.id} className="gap-3">
          <View className="flex-row items-center justify-between gap-3">
            <View className="flex-1 flex-row items-center gap-3">
              <Icon as={Gamepad2} size={20} />
              <Text className="shrink text-base font-semibold">{controller.label}</Text>
            </View>
            <Button
              testID={`cambiar-mando-${controller.id}`}
              variant="outline"
              disabled={replaceController.isPending}
              accessibilityLabel={`Cambiar ${controller.label}`}
              accessibilityState={{ expanded: broken?.id === controller.id }}
              onPress={() => choose(controller)}
              className="h-12"
            >
              <Icon as={Repeat} size={18} />
              <Text className="text-base">Cambiar mando</Text>
            </Button>
          </View>
          {broken?.id === controller.id ? (
            <View className="gap-2 rounded-2xl bg-secondary p-3">
              {data.available.length === 0 ? (
                <Text className="text-sm text-muted-foreground">
                  No hay mandos libres en esta consola.
                </Text>
              ) : (
                <>
                  <Text className="text-sm font-semibold text-muted-foreground">
                    Reemplazar {controller.label} por:
                  </Text>
                  {data.available.map((free) => (
                    <Button
                      key={free.id}
                      testID={`mando-nuevo-${free.id}`}
                      variant="outline"
                      onPress={() => setReplacement(free)}
                      className="h-12"
                    >
                      <Text className="text-base">{free.label}</Text>
                    </Button>
                  ))}
                </>
              )}
            </View>
          ) : null}
        </View>
      ))}
      {error ? (
        <Text accessibilityRole="alert" className="font-bold text-playing-tone">
          {error}
        </Text>
      ) : null}
      <ConfirmDialog
        visible={replacement !== null}
        icon={Repeat}
        title="Cambiar mando"
        message={`${broken?.label} queda como averiado y ${replacement?.label} entra en la sesión. El tiempo y el monto no cambian.`}
        confirmLabel="Cambiar"
        onConfirm={confirm}
        onCancel={() => setReplacement(null)}
      />
    </Section>
  );
}
