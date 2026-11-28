import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { Info, Plus, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';

import { ChoiceButton } from '../../src/components/ChoiceButton';
import { ConfirmDialog } from '../../src/components/ConfirmDialog';
import { FormScrollView } from '../../src/components/FormScrollView';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Section } from '../../src/components/Section';
import { Button } from '../../src/components/ui/button';
import { Icon } from '../../src/components/ui/icon';
import { Input } from '../../src/components/ui/input';
import { Text } from '../../src/components/ui/text';
import { useAddGame, useCatalog, useRemoveGame } from '../../src/hooks/useCatalog';
import { useConsoles } from '../../src/hooks/useConsoles';
import { type GameInput, gameSchemaFor } from '../../src/schemas/game';
import type { CatalogGame } from '../../src/services/gameService';
import { CONSOLE_TYPE_LABELS } from '../../src/utils/consoleLabels';

// Gestión del catálogo (HU-016): agregar y quitar juegos y elegir en qué consolas están.
export default function CatalogAdminScreen() {
  const router = useRouter();
  const { data: catalog } = useCatalog();
  const { data: consoles } = useConsoles();
  const addGame = useAddGame();
  const removeGame = useRemoveGame();
  const [removing, setRemoving] = useState<CatalogGame | null>(null);

  const { control, handleSubmit, reset, setError, formState } = useForm<GameInput>({
    resolver: zodResolver(gameSchemaFor((catalog ?? []).map((game) => game.name))),
    defaultValues: { name: '', consoleIds: [] },
  });

  const onSubmit = handleSubmit(async (input) => {
    const result = await addGame.mutateAsync(input);
    if (result.ok) {
      reset();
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

        <Section title="En el catálogo" trailing={`${catalog?.length ?? 0}`}>
          {catalog?.map((game) => (
            <View key={game.id} className="flex-row items-center gap-3">
              <View className="flex-1">
                <Text className="text-base font-bold">{game.name}</Text>
                <Text className="text-sm text-muted-foreground">
                  {game.consoles.map((console) => console.name).join(' · ')}
                  {game.isSample ? ' · Ejemplo' : ''}
                </Text>
              </View>
              <Pressable
                testID={`quitar-juego-${game.id}`}
                accessibilityRole="button"
                accessibilityLabel={`Quitar ${game.name}`}
                onPress={() => setRemoving(game)}
                hitSlop={6}
                className="h-11 w-11 items-center justify-center rounded-full bg-secondary active:bg-accent"
              >
                <Icon as={Trash2} size={20} />
              </Pressable>
            </View>
          ))}
        </Section>
      </FormScrollView>

      <ConfirmDialog
        visible={removing !== null}
        icon={Trash2}
        title="Quitar juego"
        message={`«${removing?.name ?? ''}» dejará de aparecer en la búsqueda.`}
        confirmLabel="Quitar"
        onConfirm={() => {
          if (removing) {
            removeGame.mutate(removing.id);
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
