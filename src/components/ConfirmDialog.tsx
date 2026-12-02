import type { LucideIcon } from 'lucide-react-native';
import { useState } from 'react';
import { Dimensions, Modal, Pressable, useWindowDimensions, View } from 'react-native';

import { Button } from './ui/button';
import { Icon } from './ui/icon';
import { Text } from './ui/text';

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  icon?: LucideIcon;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

type Content = Pick<Props, 'title' | 'message' | 'confirmLabel' | 'icon' | 'cancelLabel'>;

// Diálogo de confirmación propio, con el aspecto de la app, en lugar del Alert del sistema. Tocar
// fuera o el botón atrás lo cierra sin confirmar.
//
// La aparición y la salida son el fundido nativo del Modal. No se usan animaciones de Reanimated
// aquí dentro: en Android dejaban el diálogo a medias o invisible y llegaban a cerrar la app
// (NullPointerException en ViewGroup.dispatchDraw).
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  icon,
  cancelLabel = 'Cancelar',
  onConfirm,
  onCancel,
}: Props) {
  // Se vuelve a leer al rotar o cambiar el tamaño de la ventana.
  useWindowDimensions();
  const { width, height } = Dimensions.get('screen');
  // Durante el fundido de salida se sigue viendo el último contenido: quien lo abre suele borrar
  // el título al cerrar.
  const [shown, setShown] = useState<Content>({ title, message, confirmLabel, icon, cancelLabel });
  if (
    visible &&
    (shown.title !== title ||
      shown.message !== message ||
      shown.confirmLabel !== confirmLabel ||
      shown.icon !== icon ||
      shown.cancelLabel !== cancelLabel)
  ) {
    setShown({ title, message, confirmLabel, icon, cancelLabel });
  }
  return (
    <Modal
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="fade"
      visible={visible}
      onRequestClose={onCancel}
    >
      {/* En Android el Modal arranca con un tamaño estimado menor que la pantalla y lo corrige un
          instante después: centrado en él, el diálogo aparecía alto, con espacio de más abajo, y
          luego saltaba (T16). El fondo toma desde el primer cuadro el tamaño real de la pantalla. */}
      <Pressable
        accessibilityLabel="Cerrar diálogo"
        onPress={onCancel}
        style={{ position: 'absolute', top: 0, left: 0, width, height }}
        className="items-center justify-center bg-foreground/50 px-6"
      >
        <View className="w-full max-w-sm">
          <Pressable
            accessibilityViewIsModal
            onPress={() => undefined}
            className="gap-5 rounded-3xl border border-border bg-card p-6"
          >
            <View className="gap-3">
              {shown.icon ? (
                <View className="h-12 w-12 items-center justify-center rounded-2xl bg-secondary">
                  <Icon as={shown.icon} size={24} />
                </View>
              ) : null}
              <Text accessibilityRole="header" className="text-2xl font-extrabold tracking-tight">
                {shown.title}
              </Text>
              <Text className="text-base leading-6 text-muted-foreground">{shown.message}</Text>
            </View>
            <View className="flex-row gap-3">
              <Button variant="outline" onPress={onCancel} className="h-12 flex-1">
                <Text className="text-base">{shown.cancelLabel ?? 'Cancelar'}</Text>
              </Button>
              <Button testID="confirmar" onPress={onConfirm} className="h-12 flex-1">
                <Text className="text-base">{shown.confirmLabel}</Text>
              </Button>
            </View>
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
}
