import { useMutation, useQuery } from '@tanstack/react-query';
import { Lock } from 'lucide-react-native';
import { useState } from 'react';

import { pinSchema } from '../schemas/pin';
import { createPin, hasPin, verifyPin } from '../services/pinService';
import { FormScrollView } from './FormScrollView';
import { Section } from './Section';
import { StateView } from './StateView';
import { Button } from './ui/button';
import { Icon } from './ui/icon';
import { Input } from './ui/input';
import { Text } from './ui/text';

// Pide el PIN antes de mostrar la configuración; la primera vez pide crearlo (HU-013).
export function PinGate({ onUnlock }: { onUnlock: () => void }) {
  const { data: created } = useQuery({ queryKey: ['pin'], queryFn: hasPin, gcTime: 0 });
  const [pin, setPin] = useState('');
  const [repeated, setRepeated] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  // Devuelve el aviso que impide entrar, o null si se puede.
  const submit = useMutation({
    mutationFn: async (): Promise<string | null> => {
      const parsed = pinSchema.safeParse(pin);
      if (!parsed.success) {
        return parsed.error.issues[0]!.message;
      }
      if (!created) {
        if (pin !== repeated) {
          return 'Los PIN no coinciden';
        }
        await createPin(pin);
        return null;
      }
      const result = await verifyPin(pin);
      if (result.ok) {
        return null;
      }
      setPin('');
      if (result.reason === 'locked') {
        const seconds = Math.ceil((result.retryAt - Date.now()) / 1000);
        return `Demasiados intentos. Espera ${Math.max(1, seconds)} segundos.`;
      }
      const left = result.attemptsLeft;
      return `PIN incorrecto. ${left === 1 ? 'Queda 1 intento' : `Quedan ${left} intentos`}.`;
    },
    onSuccess: (problem) => {
      setMessage(problem);
      if (problem === null) {
        onUnlock();
      }
    },
  });

  if (created === undefined) {
    return <StateView kind="loading" />;
  }

  return (
    <FormScrollView insetBottom>
      <Section title={created ? 'Ingresa tu PIN' : 'Crea tu PIN de 4 dígitos'}>
        <PinInput testID="pin" label="PIN" value={pin} onChangeText={setPin} />
        {created ? null : (
          <>
            <PinInput
              testID="pin-repetido"
              label="Repite el PIN"
              value={repeated}
              onChangeText={setRepeated}
            />
            <Text className="text-sm text-muted-foreground">
              Anótalo: no hay forma de recuperarlo desde la app.
            </Text>
          </>
        )}
        {message ? (
          <Text accessibilityLiveRegion="polite" className="text-base font-bold text-destructive">
            {message}
          </Text>
        ) : null}
        <Button
          testID="entrar"
          disabled={submit.isPending}
          onPress={() => submit.mutate()}
          className="h-14 rounded-2xl"
        >
          <Icon as={Lock} size={18} className="text-primary-foreground" />
          <Text className="text-lg font-bold">{created ? 'Entrar' : 'Crear PIN'}</Text>
        </Button>
      </Section>
    </FormScrollView>
  );
}

function PinInput({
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
