import { render } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import TabsLayout from '../../app/(tabs)/_layout';

const mockScreens: { name: string; activityEnabled?: boolean }[] = [];
jest.mock('expo-router', () => {
  function Tabs({ children }: { children: ReactNode }) {
    return children;
  }
  Tabs.Screen = function Screen(props: { name: string; activityEnabled?: boolean }) {
    mockScreens.push(props);
    return null;
  };
  return { Tabs };
});

// T15 (Fase 4): the tabs that are not visible stop redrawing; the wall keeps watching the alerts.
describe('tabs layout', () => {
  it('hides every tab that is not visible with React Activity, except the console wall', async () => {
    await render(<TabsLayout />);

    expect(Object.fromEntries(mockScreens.map((s) => [s.name, !!s.activityEnabled]))).toEqual({
      index: false,
      resumen: true,
      caja: true,
      salud: true,
      sistema: true,
    });
  });
});
