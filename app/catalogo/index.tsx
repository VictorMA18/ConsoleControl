import { useRouter } from 'expo-router';
import { ListPlus } from 'lucide-react-native';
import { memo, useState } from 'react';
import { FlatList, View } from 'react-native';

import { PlatformBadge } from '../../src/components/PlatformBadge';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { SearchField } from '../../src/components/SearchField';
import { Section } from '../../src/components/Section';
import { StateView } from '../../src/components/StateView';
import { Button } from '../../src/components/ui/button';
import { Icon } from '../../src/components/ui/icon';
import { Text } from '../../src/components/ui/text';
import { useBottomInset } from '../../src/hooks/useBottomInset';
import { useCatalog } from '../../src/hooks/useCatalog';
import { usePressOnce } from '../../src/hooks/usePressOnce';
import type { CatalogGame } from '../../src/services/gameService';
import { searchGames } from '../../src/services/gameSearch';

// Catálogo rápido (HU-016): se escribe el nombre y se ve en qué consolas está cada juego. El
// catálogo se lee una vez de SQLite y se filtra en memoria, así responde sin conexión y al instante.
export default function CatalogScreen() {
  const router = useRouter();
  const once = usePressOnce();
  const bottomInset = useBottomInset();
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
      {/* Lista virtualizada (T20, Fase 4): al abrir se dibujan solo los primeros juegos y el resto
          al desplazar. Antes se dibujaban todos de una vez, con una pastilla de plataforma (dos SVG)
          por consola, y la pantalla tardaba en aparecer. */}
      <FlatList
        testID="catalogo-lista"
        data={isPending || error ? [] : results}
        keyExtractor={(game) => game.id}
        renderItem={({ item }) => <GameRow game={item} />}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={5}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        className="flex-1"
        contentContainerClassName="gap-4 p-4"
        contentContainerStyle={{ paddingBottom: 24 }}
        ListHeaderComponent={
          <SearchField
            testID="buscar-juego"
            accessibilityLabel="Nombre del juego"
            placeholder="Nombre del juego"
            value={query}
            onChangeText={setQuery}
          />
        }
        ListEmptyComponent={
          isPending ? (
            <StateView kind="loading" message="Cargando catálogo…" />
          ) : error ? (
            <StateView kind="error" message="No se pudo leer el catálogo." />
          ) : (
            <StateView
              kind="empty"
              message={query ? `No hay ningún juego «${query}».` : 'El catálogo está vacío.'}
            />
          )
        }
        ListFooterComponent={
          truncated ? (
            <Text className="text-center text-sm text-muted-foreground">
              Escribe un nombre para ver el resto del catálogo.
            </Text>
          ) : undefined
        }
      />

      {/* Siempre a la vista, aunque se desplace la lista (pedido de VN, Fase 4). */}
      <View
        testID="catalogo-pie"
        className="border-t border-border bg-card px-4 pt-3"
        style={{ paddingBottom: bottomInset + 12 }}
      >
        <Button
          testID="gestionar-catalogo"
          size="lg"
          onPress={once(() => router.push('/catalogo/gestion'))}
          className="h-16 rounded-2xl"
        >
          <Icon as={ListPlus} size={20} className="text-primary-foreground" />
          <Text className="text-lg font-bold">Gestionar juegos</Text>
        </Button>
      </View>
    </View>
  );
}

// Un juego con las consolas donde está. memo: al escribir en el buscador no se vuelven a dibujar
// los juegos que siguen en la lista.
const GameRow = memo(function GameRow({ game }: { game: CatalogGame }) {
  return (
    <Section title={game.name}>
      {game.consoles.map((console) => (
        <View key={console.id} className="flex-row items-center gap-3">
          <PlatformBadge consoleType={console.consoleType} compact />
          <Text className="flex-1 text-base font-bold">{console.name}</Text>
        </View>
      ))}
    </Section>
  );
});
