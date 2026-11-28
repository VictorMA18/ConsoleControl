import { View } from 'react-native';

import { useCustomers } from '../hooks/useCustomers';
import { useSettings } from '../hooks/useSettings';
import { canTakeCredit } from '../services/credit';
import { searchGames } from '../services/gameSearch';
import { DEFAULT_SETTINGS } from '../services/settings';
import { formatMoney } from '../utils/formatMoney';
import { normalizeText } from '../utils/normalizeText';
import { ChoiceButton } from './ChoiceButton';
import { Section } from './Section';
import { Input } from './ui/input';
import { Text } from './ui/text';

const MAX_SUGGESTIONS = 4;

type Props = { value: string; amountCents: number; onChange: (name: string) => void };

// Elige o crea al cliente de un fiado (HU-011) y avisa si pasa del límite de crédito (RN-07).
export function CreditCustomerPicker({ value, amountCents, onChange }: Props) {
  const { data: customers = [] } = useCustomers();
  const { data: settings = DEFAULT_SETTINGS } = useSettings();
  const typed = normalizeText(value);
  const chosen = customers.find((c) => normalizeText(c.name) === typed);
  const suggestions = searchGames(value, customers).slice(0, MAX_SUGGESTIONS);
  const exceeds =
    typed !== '' &&
    !canTakeCredit(chosen?.balanceCents ?? 0, amountCents, settings.creditLimitCents);

  return (
    <Section title="Cliente">
      <Input
        testID="nombre-fiado"
        accessibilityLabel="Nombre o apodo del cliente"
        value={value}
        onChangeText={onChange}
        placeholder="Nombre o apodo"
        maxLength={60}
      />
      {suggestions.length > 0 ? (
        <View className="flex-row flex-wrap gap-2">
          {suggestions.map((customer) => (
            <View key={customer.id} className="basis-[48%] grow">
              <ChoiceButton
                testID={`elegir-cliente-${customer.id}`}
                label={customer.name}
                hint={`Debe ${formatMoney(customer.balanceCents)}`}
                selected={customer.id === chosen?.id}
                onPress={() => onChange(customer.name)}
              />
            </View>
          ))}
        </View>
      ) : null}
      <Text className="text-sm text-muted-foreground">
        Elige un cliente o escribe un nombre nuevo.
      </Text>
      {exceeds ? (
        <Text accessibilityRole="alert" className="text-base font-bold text-playing-tone">
          {`Supera el límite de crédito de ${formatMoney(settings.creditLimitCents)}`}
        </Text>
      ) : null}
    </Section>
  );
}
