import { KeyRound } from 'lucide-react-native';
import { View } from 'react-native';

import { formatRecoveryCode, type VerifyPinResult } from '../services/pinService';
import { Button } from './ui/button';
import { Icon } from './ui/icon';
import { Input } from './ui/input';
import { Text } from './ui/text';

// Campo de un PIN de 4 dígitos (HU-013): teclado numérico y oculto.
export function PinInput({
  testID,
  label,
  value,
  onChangeText,
}: {
  testID: string;
  label: string;
  value: string;
  onChangeText: (value: string) => void;
}) {
  return (
    <Input
      testID={testID}
      accessibilityLabel={label}
      placeholder={label}
      value={value}
      onChangeText={onChangeText}
      keyboardType="number-pad"
      secureTextEntry
      maxLength={4}
    />
  );
}

// Aviso de un intento fallido: «PIN incorrecto. Quedan 2 intentos.» o la espera tras 3 fallos.
export function attemptProblem(
  result: Exclude<VerifyPinResult, { ok: true }>,
  subject: string,
  now: number = Date.now(),
): string {
  if (result.reason === 'locked') {
    const seconds = Math.ceil((result.retryAt - now) / 1000);
    return `Demasiados intentos. Espera ${Math.max(1, seconds)} segundos.`;
  }
  const left = result.attemptsLeft;
  return `${subject} incorrecto. ${left === 1 ? 'Queda 1 intento' : `Quedan ${left} intentos`}.`;
}

// Código de recuperación recién generado: se muestra una sola vez (L26).
export function RecoveryCodeNotice({ code, onDone }: { code: string; onDone: () => void }) {
  return (
    <View className="gap-3 rounded-2xl border border-border bg-raised p-4">
      <View className="flex-row items-center gap-2">
        <Icon as={KeyRound} size={18} className="text-muted-foreground" />
        <Text className="text-base font-bold">Código de recuperación</Text>
      </View>
      <Text
        testID="codigo-recuperacion-nuevo"
        selectable
        className="text-center text-3xl font-extrabold tracking-widest"
        style={{ fontVariant: ['tabular-nums'] }}
      >
        {formatRecoveryCode(code)}
      </Text>
      <Text className="text-sm text-muted-foreground">
        Anótalo y guárdalo lejos del celular: no se vuelve a mostrar. Sirve para poner un PIN nuevo
        si olvidas el actual.
      </Text>
      <Button testID="codigo-anotado" onPress={onDone} className="h-14 rounded-2xl">
        <Text className="text-lg font-bold">Ya lo anoté</Text>
      </Button>
    </View>
  );
}
