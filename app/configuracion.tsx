import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { ConfigurationForm } from '../src/components/ConfigurationForm';
import { PinGate } from '../src/components/PinGate';
import { ScreenHeader } from '../src/components/ScreenHeader';
import { StateView } from '../src/components/StateView';
import { useAllRates } from '../src/hooks/useConfiguration';
import { useSettings } from '../src/hooks/useSettings';

// «Configuración de Tarifas y Reglas» (HU-013). El PIN se pide cada vez que se entra.
export default function ConfigurationScreen() {
  const router = useRouter();
  const [unlocked, setUnlocked] = useState(false);
  const { data: settings } = useSettings();
  const { data: rates } = useAllRates();

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader
        title="Tarifas y Reglas"
        subtitle="Configuración del ciber"
        onBack={() => router.back()}
      />
      {!unlocked ? (
        <PinGate onUnlock={() => setUnlocked(true)} />
      ) : settings && rates ? (
        <ConfigurationForm settings={settings} rates={rates} />
      ) : (
        <StateView kind="loading" />
      )}
    </View>
  );
}
