import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react-native';
import { useState } from 'react';
import { type Control, Controller, type FieldPath, useForm } from 'react-hook-form';
import { View } from 'react-native';

import type { Rate } from '../db/schema';
import { CONSOLE_TYPES } from '../db/schema/enums';
import { useSaveConfiguration } from '../hooks/useConfiguration';
import {
  configurationFormSchema,
  type ConfigurationFormValues,
  type ConfigurationInput,
} from '../schemas/settings';
import type { Settings } from '../services/settings';
import { CONSOLE_TYPE_LABELS } from '../utils/consoleLabels';
import { FormScrollView } from './FormScrollView';
import { Section } from './Section';
import { Button } from './ui/button';
import { Icon } from './ui/icon';
import { Input } from './ui/input';
import { Text } from './ui/text';

// Solo estos bloques cambian algún monto: son las duraciones que se contratan, y la hora además
// fija el cobro por minuto.
const EDITABLE_BLOCKS: Record<number, string> = { 30: '30 min', 60: '1 hora', 120: '2 horas' };

const toSoles = (cents: number) => (cents / 100).toFixed(2);

function formValues(settings: Settings, rates: readonly Rate[]): ConfigurationFormValues {
  const order = (rate: Rate) => CONSOLE_TYPES.indexOf(rate.consoleType) * 1000 + rate.blockMinutes;
  return {
    settings: {
      creditLimitCents: toSoles(settings.creditLimitCents),
      auditThresholdCents: toSoles(settings.auditThresholdCents),
      cleaningThresholdHours: String(settings.cleaningThresholdHours),
      thermalPasteThresholdHours: String(settings.thermalPasteThresholdHours),
    },
    rates: rates
      .filter((rate) => rate.blockMinutes in EDITABLE_BLOCKS)
      .sort((a, b) => order(a) - order(b))
      .map((rate) => ({
        consoleType: rate.consoleType,
        blockMinutes: rate.blockMinutes as 30 | 60 | 120,
        priceCents: toSoles(rate.priceCents),
        extraControllerCents: toSoles(rate.extraControllerCents),
      })),
  };
}

type FormControl = Control<ConfigurationFormValues, unknown, ConfigurationInput>;

// Edición de precios y reglas (HU-013). Solo se guarda si todo es válido.
export function ConfigurationForm({
  settings,
  rates,
}: {
  settings: Settings;
  rates: readonly Rate[];
}) {
  const save = useSaveConfiguration();
  const [message, setMessage] = useState<string | null>(null);
  const [initial] = useState(() => formValues(settings, rates));
  const { control, handleSubmit } = useForm<ConfigurationFormValues, unknown, ConfigurationInput>({
    resolver: zodResolver(configurationFormSchema),
    defaultValues: initial,
  });

  const onSubmit = handleSubmit(
    async (input) => {
      setMessage(null);
      const result = await save.mutateAsync(input);
      setMessage(result.ok ? 'Cambios guardados' : result.errors[0]!.message);
    },
    () => setMessage('Revisa los campos marcados: no se guardó nada'),
  );

  const types = CONSOLE_TYPES.filter((type) => initial.rates.some((r) => r.consoleType === type));

  return (
    <FormScrollView insetBottom>
      <Text className="text-sm text-muted-foreground">
        El cobro usa el precio de 1 hora según los minutos jugados. Los de 30 min y 2 horas son el
        monto estimado al iniciar. Las sesiones en curso conservan su precio.
      </Text>

      {types.map((type) => (
        <Section key={type} title={`Precios ${CONSOLE_TYPE_LABELS[type]} (S/)`}>
          {initial.rates.map((rate, index) =>
            rate.consoleType === type ? (
              <View key={rate.blockMinutes} className="gap-1">
                <Text className="text-sm font-bold">{EDITABLE_BLOCKS[rate.blockMinutes]}</Text>
                <View className="flex-row gap-2">
                  <View className="flex-1">
                    <Field
                      control={control}
                      name={`rates.${index}.priceCents`}
                      testID={`${type}-${rate.blockMinutes}-precio`}
                      label="Precio"
                    />
                  </View>
                  <View className="flex-1">
                    <Field
                      control={control}
                      name={`rates.${index}.extraControllerCents`}
                      testID={`${type}-${rate.blockMinutes}-extra`}
                      label="Mando extra"
                    />
                  </View>
                </View>
              </View>
            ) : null,
          )}
        </Section>
      ))}

      <Section title="Reglas">
        <Field
          control={control}
          name="settings.creditLimitCents"
          testID="limite-credito"
          label="Límite de crédito por cliente (S/)"
        />
        <Field
          control={control}
          name="settings.auditThresholdCents"
          testID="umbral-descuadre"
          label="Descuadre de caja a revisar (S/)"
        />
        <Field
          control={control}
          name="settings.cleaningThresholdHours"
          testID="horas-limpieza"
          label="Horas de uso para limpieza"
        />
        <Field
          control={control}
          name="settings.thermalPasteThresholdHours"
          testID="horas-pasta"
          label="Horas de uso para pasta térmica"
        />
      </Section>

      {message ? (
        <Text accessibilityLiveRegion="polite" className="text-base font-bold">
          {message}
        </Text>
      ) : null}
      <Button
        testID="guardar-configuracion"
        disabled={save.isPending}
        onPress={() => onSubmit()}
        className="h-14 rounded-2xl"
      >
        <Icon as={Save} size={18} className="text-primary-foreground" />
        <Text className="text-lg font-bold">Guardar cambios</Text>
      </Button>
    </FormScrollView>
  );
}

function Field({
  control,
  name,
  testID,
  label,
}: {
  control: FormControl;
  name: FieldPath<ConfigurationFormValues>;
  testID: string;
  label: string;
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <View className="gap-1">
          <Text className="text-sm text-muted-foreground">{label}</Text>
          <Input
            testID={testID}
            accessibilityLabel={label}
            value={String(field.value ?? '')}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            keyboardType="decimal-pad"
          />
          {fieldState.error ? (
            <Text accessibilityLiveRegion="polite" className="text-sm font-bold text-destructive">
              {fieldState.error.message}
            </Text>
          ) : null}
        </View>
      )}
    />
  );
}
