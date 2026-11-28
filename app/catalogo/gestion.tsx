import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { Info, Plus, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';

import { ChoiceButton } from '../../src/components/ChoiceButton';
import { ConfirmDialog } from '../../src/components/ConfirmDialog';
import { FormScrollView } from '../../src/components/FormScrollView';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { SearchField } from '../../src/components/SearchField';
import { Section } from '../../src/components/Section';
import { StateView } from '../../src/components/StateView';
import { Button } from '../../src/components/ui/button';
import { Icon } from '../../src/components/ui/icon';
import { Input } from '../../src/components/ui/input';
import { Text } from '../../src/components/ui/text';
import { useAddGame, useCatalog, useRemoveGame } from '../../src/hooks/useCatalog';
import { useConsoles } from '../../src/hooks/useConsoles';
import { type GameInput, gameSchemaFor } from '../../src/schemas/game';
import { searchGames } from '../../src/services/gameSearch';
import type { CatalogGame } from '../../src/services/gameService';
import { cn } from '../../src/utils/cn';
import { CONSOLE_TYPE_LABELS } from '../../src/utils/consoleLabels';

// Gestión del catálogo (HU-016): agregar y quitar juegos y elegir en qué consolas están. La lista
// y el alta van en vistas separadas para que cada una se vea sin desplazarse por la otra.
export default function CatalogAdminScreen() {
  const router = useRouter();
  const { data: catalog } = useCatalog();
  const { data: consoles } = useConsoles();
  const addGame = useAddGame();
  const removeGame = useRemoveGame();
  const [removing, setRemoving] = useState<CatalogGame | null>(null);
  const [view, setView] = useState<'list' | 'add'>('list');
  const [query, setQuery] = useState('');
  const [removeError, setRemoveError] = useState<string | null>(null);
  const total = catalog?.length ?? 0;
  const results = searchGames(query, catalog ?? []);

  const { control, handleSubmit, reset, setError, formState } = useForm<GameInput>({
    resolver: zodResolver(gameSchemaFor((catalog ?? []).map((game) => game.name))),
    defaultValues: { name: '', consoleIds: [] },
  });

  const onSubmit = handleSubmit(async (input) => {
    const result = await addGame.mutateAsync(input);
    if (result.ok) {
      reset();
      // Vuelve a la lista mostrando el juego recién agregado.
      setQuery(input.name);
      setView('list');
    } else {
      setError('name', { message: result.message });
    }
  });

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader
        title="Gestionar juegos"
        subtitle="Agregar y quitar del catálogo"
        onBack={() => router.back()}
      />
      <FormScrollView insetBottom>
        {catalog?.some((game) => game.isSample) ? (
          <View className="flex-row items-center gap-3 rounded-2xl border border-border bg-raised p-4">
            <Icon as={Info} size={20} />
            <Text className="flex-1 text-sm font-semibold">
              Hay datos de ejemplo, reemplazar por el catálogo real.
            </Text>
          </View>
        ) : null}

        <View className="flex-row gap-2">
          <View className="flex-1">
            <ChoiceButton
              testID="vista-lista"
              label="En el catálogo"
              hint={`${total} ${total === 1 ? 'juego' : 'juegos'}`}
              selected={view === 'list'}
              onPress={() => setView('list')}
            />
          </View>
          <View className="flex-1">
            <ChoiceButton
              testID="vista-agregar"
              label="Agregar"
              hint="Juego nuevo"
              selected={view === 'add'}
              onPress={() => setView('add')}
            />
          </View>
        </View>

        {view === 'add' ? (
          <Section title="Nuevo juego">
            <Controller
              control={control}
              name="name"
              render={({ field }) => (
                <Input
                  testID="nombre-juego"
                  accessibilityLabel="Nombre del juego"
                  placeholder="Nombre del juego"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  maxLength={60}
                />
              )}
            />
            <FieldError message={formState.errors.name?.message} />

            <Controller
              control={control}
              name="consoleIds"
              render={({ field }) => (
                <View className="flex-row flex-wrap gap-2">
                  {consoles?.map((console) => {
                    const selected = field.value.includes(console.id);
                    return (
                      <View key={console.id} className="basis-[48%] grow">
                        <ChoiceButton
                          testID={`juego-consola-${console.id}`}
                          role="checkbox"
                          label={console.name}
                          hint={CONSOLE_TYPE_LABELS[console.consoleType]}
                          selected={selected}
                          onPress={() =>
                            field.onChange(
                              selected
                                ? field.value.filter((id) => id !== console.id)
                                : [...field.value, console.id],
                            )
                          }
                        />
                      </View>
                    );
                  })}
                </View>
              )}
            />
            <FieldError message={formState.errors.consoleIds?.message} />

            <Button
              testID="agregar-juego"
              disabled={addGame.isPending}
              onPress={() => onSubmit()}
              className="h-14 rounded-2xl"
            >
              <Icon as={Plus} size={20} className="text-primary-foreground" />
              <Text className="text-lg font-bold">Agregar juego</Text>
            </Button>
          </Section>
        ) : (
          <>
            <SearchField
              testID="buscar-en-gestion"
              accessibilityLabel="Buscar en el catálogo"
              placeholder="Buscar en el catálogo"
              value={query}
              onChangeText={setQuery}
            />
            <FieldError message={removeError ?? undefined} />
            {results.length === 0 ? (
              <StateView
                kind="empty"
                message={query ? `No hay ningún juego «${query}».` : 'El catálogo está vacío.'}
              />
            ) : (
              <View className="rounded-3xl border border-border bg-card px-4">
                {results.map((game, index) => (
                  <View
                    key={game.id}
                    className={cn(
                      'flex-row items-center gap-3 py-3',
                      index > 0 && 'border-t border-border',
                    )}
                  >
                    <View className="flex-1">
                      <Text numberOfLines={1} className="text-base font-bold">
                        {game.name}
                      </Text>
                      <Text numberOfLines={1} className="text-sm text-muted-foreground">
                        {game.isSample ? 'Ejemplo · ' : ''}
                        {game.consoles.map((console) => console.name).join(' · ')}
                      </Text>
                    </View>
                    <Button
                      testID={`quitar-juego-${game.id}`}
                      accessibilityLabel={`Quitar ${game.name}`}
                      variant="outline"
                      onPress={() => {
                        setRemoveError(null);
                        setRemoving(game);
                      }}
                      className="h-11 px-3"
                    >
                      <Icon as={Trash2} size={18} className="text-playing-tone" />
                      {/* El margen derecho evita que Android recorte la última letra. */}
                      <Text className="pr-1 font-bold text-playing-tone">Quitar</Text>
                    </Button>
                  </View>
                ))}
              </View>
            )}
            {!query.trim() && total > results.length ? (
              <Text className="text-center text-sm text-muted-foreground">
                Busca por nombre para ver el resto.
              </Text>
            ) : null}
          </>
        )}
      </FormScrollView>

      <ConfirmDialog
        visible={removing !== null}
        icon={Trash2}
        title="Quitar juego"
        message={`«${removing?.name ?? ''}» dejará de aparecer en la búsqueda.`}
        confirmLabel="Quitar"
        onConfirm={() => {
          if (removing) {
            removeGame.mutate(removing.id, {
              onError: () => setRemoveError('No se pudo quitar el juego. Inténtalo de nuevo.'),
            });
          }
          setRemoving(null);
        }}
        onCancel={() => setRemoving(null)}
      />
    </View>
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? (
    <Text accessibilityRole="alert" className="text-base font-bold text-playing-tone">
      {message}
    </Text>
  ) : null;
}
