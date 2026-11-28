import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react-native';
import { useState } from 'react';
import { type Control, Controller, type FieldPath, useForm, useWatch } from 'react-hook-form';
import { View } from 'react-native';

import type { Rate } from '../db/schema';
import { CONSOLE_TYPES } from '../db/schema/enums';
import { useBottomInset } from '../hooks/useBottomInset';
import { useSaveConfiguration } from '../hooks/useConfiguration';
import {
  configurationFormSchema,
  type ConfigurationFormValues,
  type ConfigurationInput,
  parseSoles,
} from '../schemas/settings';
import type { Settings } from '../services/settings';
import { perMinuteCents, proRatedCents } from '../services/tariff';
import { CONSOLE_TYPE_LABELS } from '../utils/consoleLabels';
import { formatMoney } from '../utils/formatMoney';
import { FormScrollView } from './FormScrollView';
import { PinSettings } from './PinSettings';
import { Section } from './Section';
import { Button } from './ui/button';
import { Icon } from './ui/icon';
import { Input } from './ui/input';
import { Text } from './ui/text';

// Solo se edita la fila de la hora: de su precio salen 30 min, 2 h y el cobro por minuto, y su
// recargo por mando es fijo por sesión (HU-013, L24-L26).
const HOUR = 60;

const toSoles = (cents: number) => (cents / 100).toFixed(2);

function formValues(settings: Settings, rates: readonly Rate[]): ConfigurationFormValues {
  return {
    settings: {
      creditLimitCents: toSoles(settings.creditLimitCents),
      auditThresholdCents: toSoles(settings.auditThresholdCents),
      cleaningThresholdHours: String(settings.cleaningThresholdHours),
      thermalPasteThresholdHours: String(settings.thermalPasteThresholdHours),
    },
    rates: rates
      .filter((rate) => rate.blockMinutes === HOUR)
      .sort((a, b) => CONSOLE_TYPES.indexOf(a.consoleType) - CONSOLE_TYPES.indexOf(b.consoleType))
      .map((rate) => ({
        consoleType: rate.consoleType,
        blockMinutes: HOUR,
        priceCents: toSoles(rate.priceCents),
        extraControllerCents: toSoles(rate.extraControllerCents),
      })),
  };
}

type FormControl = Control<ConfigurationFormValues, unknown, ConfigurationInput>;

// «Configuración de Tarifas y Reglas» (HU-013) en secciones: Precios, Reglas y PIN. Solo se
// guarda si todo es válido. «Guardar» queda fijo abajo, como «Iniciar sesión» (L26).
export function ConfigurationForm({
  settings,
  rates,
}: {
  settings: Settings;
  rates: readonly Rate[];
}) {
  const save = useSaveConfiguration();
  const bottomInset = useBottomInset();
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

  return (
    <View className="flex-1">
      <FormScrollView testID="configuracion-contenido">
        <Section title="Precios" trailing="Soles">
          <Text className="text-sm text-muted-foreground">
            De la hora salen 30 min, 2 horas y el cobro por minuto. El mando extra se cobra una vez
            por sesión. Las sesiones en curso conservan su precio.
          </Text>
          {initial.rates.map((rate, index) => (
            <RateRow key={rate.consoleType} control={control} index={index} rate={rate} />
          ))}
        </Section>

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

        <PinSettings />
      </FormScrollView>

      <View
        className="gap-2 border-t border-border bg-card px-4 pt-3"
        style={{ paddingBottom: bottomInset + 12 }}
      >
        {message ? (
          <Text accessibilityLiveRegion="polite" className="text-center text-base font-bold">
            {message}
          </Text>
        ) : null}
        <Button
          testID="guardar-configuracion"
          size="lg"
          disabled={save.isPending}
          onPress={() => onSubmit()}
          className="h-16 rounded-2xl"
        >
          <Icon as={Save} size={20} className="text-primary-foreground" />
          <Text className="text-xl font-bold">Guardar cambios</Text>
        </Button>
      </View>
    </View>
  );
}

// Una consola: precio por hora y mando extra editables, y lo que sale de la hora a la vista.
function RateRow({
  control,
  index,
  rate,
}: {
  control: FormControl;
  index: number;
  rate: ConfigurationFormValues['rates'][number];
}) {
  const typed = useWatch({ control, name: `rates.${index}.priceCents` });
  const hour = parseSoles(String(typed ?? ''));
  const valid = Number.isFinite(hour) && hour > 0;
  const type = rate.consoleType;
  return (
    <View className="gap-2 border-t border-border pt-3">
      <Text className="text-base font-bold">{CONSOLE_TYPE_LABELS[type]}</Text>
      <View className="flex-row gap-2">
        <View className="flex-1">
          <Field
            control={control}
            name={`rates.${index}.priceCents`}
            testID={`${type}-${HOUR}-precio`}
            label="Por hora"
          />
        </View>
        <View className="flex-1">
          <Field
            control={control}
            name={`rates.${index}.extraControllerCents`}
            testID={`${type}-${HOUR}-extra`}
            label="Mando extra"
          />
        </View>
      </View>
      <View className="flex-row gap-2">
        <Derived
          label="30 min"
          testID={`${type}-30min`}
          value={valid ? formatMoney(proRatedCents(hour, 30)) : '—'}
        />
        <Derived
          label="2 horas"
          testID={`${type}-2h`}
          value={valid ? formatMoney(proRatedCents(hour, 120)) : '—'}
        />
        <Derived
          label="Por minuto"
          testID={`${type}-por-minuto`}
          value={valid ? `≈ ${formatMoney(perMinuteCents(hour))}` : '—'}
        />
      </View>
    </View>
  );
}

function Derived({ label, testID, value }: { label: string; testID: string; value: string }) {
  return (
    <View className="flex-1 gap-0.5 rounded-xl bg-raised px-3 py-2">
      <Text className="text-xs text-muted-foreground">{label}</Text>
      <Text testID={testID} className="text-sm font-bold" style={{ fontVariant: ['tabular-nums'] }}>
        {value}
      </Text>
    </View>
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
