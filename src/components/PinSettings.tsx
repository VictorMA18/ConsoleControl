import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { KeyRound } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { pinSchema } from '../schemas/pin';
import { changePin, hasRecoveryCode, regenerateRecoveryCode } from '../services/pinService';
import { attemptProblem, PinInput, RecoveryCodeNotice } from './PinInput';
import { Section } from './Section';
import { Button } from './ui/button';
import { Icon } from './ui/icon';
import { Text } from './ui/text';

const RECOVERY_QUERY = ['pin', 'recovery'];

// Sección «PIN» de la configuración (HU-013, L26): cambiar el PIN con el actual y generar otro
// código de recuperación. Un PIN creado antes del código no tiene uno: se invita a generarlo.
export function PinSettings() {
  const queryClient = useQueryClient();
  const { data: withCode } = useQuery({
    queryKey: RECOVERY_QUERY,
    queryFn: hasRecoveryCode,
    gcTime: 0,
  });
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [repeated, setRepeated] = useState('');
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const [newCode, setNewCode] = useState<string | null>(null);

  const change = useMutation({
    mutationFn: async (): Promise<{ text: string; ok: boolean }> => {
      const parsed = pinSchema.safeParse(next);
      if (!parsed.success) {
        return { text: parsed.error.issues[0]!.message, ok: false };
      }
      if (next !== repeated) {
        return { text: 'Los PIN no coinciden', ok: false };
      }
      const result = await changePin(current, next);
      if (!result.ok) {
        return { text: attemptProblem(result, 'PIN actual'), ok: false };
      }
      return { text: 'PIN cambiado', ok: true };
    },
    onSuccess: (outcome) => {
      setMessage(outcome);
      if (outcome.ok) {
        setCurrent('');
        setNext('');
        setRepeated('');
      }
    },
  });

  const generate = useMutation({
    mutationFn: regenerateRecoveryCode,
    onSuccess: async (code) => {
      setNewCode(code);
      await queryClient.invalidateQueries({ queryKey: RECOVERY_QUERY });
    },
  });

  return (
    <Section title="PIN">
      <Text className="text-sm font-bold">Cambiar PIN</Text>
      <PinInput testID="pin-actual" label="PIN actual" value={current} onChangeText={setCurrent} />
      <View className="flex-row gap-2">
        <View className="flex-1">
          <PinInput testID="pin-cambio" label="PIN nuevo" value={next} onChangeText={setNext} />
        </View>
        <View className="flex-1">
          <PinInput
            testID="pin-cambio-repetido"
            label="Repite el PIN"
            value={repeated}
            onChangeText={setRepeated}
          />
        </View>
      </View>
      {message ? (
        <Text
          accessibilityLiveRegion="polite"
          className={message.ok ? 'text-base font-bold' : 'text-base font-bold text-destructive'}
        >
          {message.text}
        </Text>
      ) : null}
      <Button
        testID="cambiar-pin"
        variant="outline"
        disabled={change.isPending}
        onPress={() => change.mutate()}
        className="h-12 rounded-2xl"
      >
        <Text className="text-base font-bold">Cambiar PIN</Text>
      </Button>

      <View className="gap-3 border-t border-border pt-3">
        <Text className="text-sm font-bold">Código de recuperación</Text>
        {newCode ? (
          <RecoveryCodeNotice code={newCode} onDone={() => setNewCode(null)} />
        ) : (
          <>
            <Text
              className={
                withCode === false
                  ? 'text-sm font-semibold text-warning-tone'
                  : 'text-sm text-muted-foreground'
              }
            >
              {withCode === false
                ? 'Este PIN no tiene código de recuperación. Genera uno para poder poner un PIN nuevo si lo olvidas.'
                : 'Si generas otro código, el anterior deja de servir.'}
            </Text>
            <Button
              testID="generar-codigo"
              variant="outline"
              disabled={generate.isPending}
              onPress={() => generate.mutate()}
              className="h-12 rounded-2xl"
            >
              <Icon as={KeyRound} size={18} />
              <Text className="text-base font-bold">
                {withCode === false ? 'Generar código' : 'Generar otro código'}
              </Text>
            </Button>
          </>
        )}
      </View>
    </Section>
  );
}
