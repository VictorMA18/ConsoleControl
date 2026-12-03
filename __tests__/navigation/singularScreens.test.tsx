import { router, Stack } from 'expo-router';
import { act, renderRouter } from 'expo-router/testing-library';
import { Text } from 'react-native';

import { STACK_SCREENS } from '../../src/navigation/stackScreens';

// The project does not include the Node types, so the built-in module is loaded this way.
const { readdirSync } = process.getBuiltinModule('node:fs');

// T17 (Fase 4): several presses on a wall card used to stack the same screen twice when the
// transition took longer than the press guard. Each stack screen is singular: the same route with
// the same params is never stacked twice.
function Layout({ singular }: { singular: boolean }) {
  return (
    <Stack>
      {STACK_SCREENS.map((name) => (
        <Stack.Screen key={name} name={name} dangerouslySingular={singular} />
      ))}
    </Stack>
  );
}

const Screen = () => <Text>screen</Text>;

// The layout registers every stack screen, so the test router declares all of them (as stubs) to
// avoid the «No route named …» warning for the ones this test never opens.
const otherScreens = Object.fromEntries(
  STACK_SCREENS.filter((name) => name !== 'cobro/[sessionId]').map((name) => [name, Screen]),
);

async function pushThreeTimes(singular: boolean) {
  const { getRouterState } = await renderRouter({
    _layout: () => <Layout singular={singular} />,
    index: Screen,
    ...otherScreens,
    'cobro/[sessionId]': Screen,
  });
  for (let press = 0; press < 3; press += 1) {
    await act(() => router.push({ pathname: '/cobro/[sessionId]', params: { sessionId: 's1' } }));
  }
  // The root state wraps the layout's stack.
  const stack = getRouterState()?.routes[0]?.state;
  return stack?.routes.map((route) => route.name);
}

describe('stack screens', () => {
  it('stack the same screen again without the singular option (the reported bug)', async () => {
    expect(await pushThreeTimes(false)).toHaveLength(4);
  });

  it('do not stack the same screen twice for the same session', async () => {
    expect(await pushThreeTimes(true)).toEqual(['index', 'cobro/[sessionId]']);
  });

  it('cover every screen outside the tabs', () => {
    const screens = (readdirSync('app', { recursive: true }) as string[])
      .filter((file) => file.endsWith('.tsx') && !file.startsWith('(tabs)'))
      .filter((file) => !file.endsWith('_layout.tsx'))
      .map((file) => file.replace(/\.tsx$/, ''));

    expect([...STACK_SCREENS].sort()).toEqual(screens.sort());
  });
});
