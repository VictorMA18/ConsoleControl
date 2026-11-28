import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { useMaintenanceStatus } from '../../src/hooks/useMaintenance';
import { DEFAULT_SETTINGS } from '../../src/services/settings';

jest.mock('../../src/services/consoleService', () => ({ listConsoles: jest.fn() }));
jest.mock('../../src/services/healthService', () => ({
  listEquipment: jest.fn(async () => [{ id: 'a', name: 'MAQ #1', usageMinutes: 120 * 60 }]),
}));
jest.mock('../../src/services/maintenanceService', () => ({
  listMaintenances: jest.fn(async () => []),
}));
jest.mock('../../src/services/settingsService', () => ({
  getSettings: jest.fn(async () => ({
    ...jest.requireActual('../../src/services/settings').DEFAULT_SETTINGS,
    cleaningThresholdHours: 100,
    thermalPasteThresholdHours: 130,
  })),
}));

describe('useMaintenanceStatus with configured thresholds (HU-013)', () => {
  it('raises the alerts at the saved hours instead of the defaults', async () => {
    expect(DEFAULT_SETTINGS.cleaningThresholdHours).toBe(150);
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
    const { result } = await renderHook(() => useMaintenanceStatus(), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    });

    await waitFor(() => expect(result.current).toHaveLength(2), { timeout: 4000 });
    expect(result.current.map((s) => [s.kind, s.thresholdMinutes, s.due])).toEqual([
      ['limpieza', 100 * 60, true],
      ['pasta_termica', 130 * 60, false],
    ]);
  });
});
