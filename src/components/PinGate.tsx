import { useMutation, useQuery } from '@tanstack/react-query';
import { Lock } from 'lucide-react-native';
import { useState } from 'react';

import { pinSchema } from '../schemas/pin';
import { createPin, hasPin, resetPinWithRecoveryCode, verifyPin } from '../services/pinService';
import { FormScrollView } from './FormScrollView';
import { attemptProblem, PinInput, RecoveryCodeNotice } from './PinInput';
import { Section } from './Section';
import { StateView } from './StateView';
import { Button } from './ui/button';
import { Icon } from './ui/icon';
import { Input } from './ui/input';
import { Text } from './ui/text';

// Resultado de un envío: un aviso que impide seguir, un código nuevo que mostrar o pasar.
type Outcome = { problem: string } | { recoveryCode: string } | { unlocked: true };

// Pide el PIN antes de mostrar la configuración; la primera vez pide crearlo (HU-013). Si se
// olvidó, «Olvidé mi PIN» pone uno nuevo con el código de recuperación (L26). Cada código nuevo
// se muestra una sola vez antes de entrar.
export function PinGate({ onUnlock }: { onUnlock: () => void }) {
  const { data: created } = useQuery({ queryKey: ['pin'], queryFn: hasPin, gcTime: 0 });
  const [forgot, setForgot] = useState(false);
  const [code, setCode] = useState('');
  const [pin, setPin] = useState('');
  const [repeated, setRepeated] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [newCode, setNewCode] = useState<string | null>(null);

  const submit = useMutation({
    mutationFn: async (): Promise<Outcome> => {
      const parsed = pinSchema.safeParse(pin);
      if (!parsed.success) {
        return { problem: parsed.error.issues[0]!.message };
      }
      if (!created || forgot) {
        if (pin !== repeated) {
          return { problem: 'Los PIN no coinciden' };
        }
      }
      if (!created) {
        return { recoveryCode: await createPin(pin) };
      }
      if (forgot) {
        if (code.trim() === '') {
          return { problem: 'Escribe el código de recuperación' };
        }
        const result = await resetPinWithRecoveryCode(code, pin);
        return result.ok
          ? { recoveryCode: result.recoveryCode }
          : { problem: attemptProblem(result, 'Código') };
      }
      const result = await verifyPin(pin);
      if (result.ok) {
        return { unlocked: true };
      }
      setPin('');
      return { problem: attemptProblem(result, 'PIN') };
    },
    onSuccess: (outcome) => {
      if ('problem' in outcome) {
        setMessage(outcome.problem);
      } else if ('recoveryCode' in outcome) {
        setMessage(null);
        setNewCode(outcome.recoveryCode);
      } else {
        onUnlock();
      }
    },
  });

  if (created === undefined) {
    return <StateView kind="loading" />;
  }

  if (newCode) {
    return (
      <FormScrollView insetBottom>
        <RecoveryCodeNotice code={newCode} onDone={onUnlock} />
      </FormScrollView>
    );
  }

  const title = !created
    ? 'Crea tu PIN de 4 dígitos'
    : forgot
      ? 'Pon un PIN nuevo'
      : 'Ingresa tu PIN';

  return (
    <FormScrollView insetBottom>
      <Section title={title}>
        {forgot ? (
          <Input
            testID="codigo-recuperacion"
            accessibilityLabel="Código de recuperación"
            placeholder="Código de recuperación"
            value={code}
            onChangeText={setCode}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={9}
          />
        ) : null}
        <PinInput
          testID={forgot ? 'pin-nuevo' : 'pin'}
          label={forgot ? 'PIN nuevo' : 'PIN'}
          value={pin}
          onChangeText={setPin}
        />
        {!created || forgot ? (
          <PinInput
            testID={forgot ? 'pin-nuevo-repetido' : 'pin-repetido'}
            label="Repite el PIN"
            value={repeated}
            onChangeText={setRepeated}
          />
        ) : null}
        {!created ? (
          <Text className="text-sm text-muted-foreground">
            Al crearlo verás un código de recuperación: sirve para poner un PIN nuevo si lo olvidas.
          </Text>
        ) : null}
        {message ? (
          <Text accessibilityLiveRegion="polite" className="text-base font-bold text-destructive">
            {message}
          </Text>
        ) : null}
        <Button
          testID={forgot ? 'restablecer-pin' : 'entrar'}
          disabled={submit.isPending}
          onPress={() => submit.mutate()}
          className="h-14 rounded-2xl"
        >
          <Icon as={Lock} size={18} className="text-primary-foreground" />
          <Text className="text-lg font-bold">
            {!created ? 'Crear PIN' : forgot ? 'Cambiar PIN' : 'Entrar'}
          </Text>
        </Button>
        {created ? (
          <Button
            testID={forgot ? 'volver-pin' : 'olvide-pin'}
            variant="ghost"
            onPress={() => {
              setForgot(!forgot);
              setPin('');
              setRepeated('');
              setCode('');
              setMessage(null);
            }}
            className="h-12 rounded-2xl"
          >
            <Text className="text-base font-semibold">
              {forgot ? 'Volver a ingresar el PIN' : 'Olvidé mi PIN'}
            </Text>
          </Button>
        ) : null}
      </Section>
    </FormScrollView>
  );
}
