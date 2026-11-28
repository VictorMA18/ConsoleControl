import { useRouter } from 'expo-router';
import { ListPlus } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { FormScrollView } from '../../src/components/FormScrollView';
import { PlatformBadge } from '../../src/components/PlatformBadge';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { SearchField } from '../../src/components/SearchField';
import { Section } from '../../src/components/Section';
import { StateView } from '../../src/components/StateView';
import { Button } from '../../src/components/ui/button';
import { Icon } from '../../src/components/ui/icon';
import { Text } from '../../src/components/ui/text';
import { useCatalog } from '../../src/hooks/useCatalog';
import { usePressOnce } from '../../src/hooks/usePressOnce';
import { searchGames } from '../../src/services/gameSearch';

// Catálogo rápido (HU-016): se escribe el nombre y se ve en qué consolas está cada juego. El
// catálogo se lee una vez de SQLite y se filtra en memoria, así responde sin conexión y al instante.
export default function CatalogScreen() {
  const router = useRouter();
  const once = usePressOnce();
  const { data: catalog, isPending, error } = useCatalog();
  const [query, setQuery] = useState('');
  const results = searchGames(query, catalog ?? []);
  const truncated = !query.trim() && (catalog?.length ?? 0) > results.length;

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader
        title="Catálogo"
        subtitle="¿Dónde está el juego?"
        onBack={() => router.back()}
      />
      <FormScrollView insetBottom>
        <SearchField
          testID="buscar-juego"
          accessibilityLabel="Nombre del juego"
          placeholder="Nombre del juego"
          value={query}
          onChangeText={setQuery}
        />

        {isPending ? (
          <StateView kind="loading" message="Cargando catálogo…" />
        ) : error ? (
          <StateView kind="error" message="No se pudo leer el catálogo." />
        ) : results.length === 0 ? (
          <StateView
            kind="empty"
            message={query ? `No hay ningún juego «${query}».` : 'El catálogo está vacío.'}
          />
        ) : (
          results.map((game) => (
            <Section
              key={game.id}
              title={game.name}
              trailing={game.isSample ? 'Ejemplo' : undefined}
            >
              {game.consoles.map((console) => (
                <View key={console.id} className="flex-row items-center gap-3">
                  <PlatformBadge consoleType={console.consoleType} compact />
                  <Text className="flex-1 text-base font-bold">{console.name}</Text>
                </View>
              ))}
            </Section>
          ))
        )}

        {truncated ? (
          <Text className="text-center text-sm text-muted-foreground">
            Escribe un nombre para ver el resto del catálogo.
          </Text>
        ) : null}

        <Button
          testID="gestionar-catalogo"
          variant="outline"
          onPress={once(() => router.push('/catalogo/gestion'))}
          className="h-14 rounded-2xl"
        >
          <Icon as={ListPlus} size={20} />
          <Text className="text-lg font-bold">Gestionar juegos</Text>
        </Button>
      </FormScrollView>
    </View>
  );
}
