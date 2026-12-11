import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react-native';
import { Text } from 'react-native';

import { useNow } from '../../src/hooks/useNow';

// Regression tests for the act() setup in jest.setup.js. In CI the screens take longer than one
// second, so the shared clock and React Query updates land outside act() and React logs
// "not wrapped in act(...)" or "not configured to support act(...)". These tests force both
// cases with real timers and fail if React logs anything.

let consoleError: jest.SpyInstance;
let client: QueryClient;

beforeEach(() => {
  consoleError = jest.spyOn(console, 'error');
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
});

afterEach(() => {
  consoleError.mockRestore();
  client.clear();
});

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function Clock() {
  return <Text>{String(useNow())}</Text>;
}

describe('act() setup for real timers (jest.setup.js)', () => {
  it('lets the clock tick outside act() without warnings', async () => {
    await render(<Clock />);

    await sleep(1_500);

    expect(consoleError).not.toHaveBeenCalled();
  });

  it('lets the clock tick while waitFor is polling without warnings', async () => {
    const start = Date.now();
    await render(<Clock />);

    await waitFor(() => expect(Date.now() - start).toBeGreaterThan(1_500), { timeout: 3_000 });

    expect(consoleError).not.toHaveBeenCalled();
  });

  it('lets a React Query result arrive outside act() without warnings', async () => {
    function Slow() {
      const { data } = useQuery({
        queryKey: ['slow'],
        queryFn: async () => {
          await sleep(300);
          return 'loaded';
        },
      });
      return <Text>{data ?? 'loading'}</Text>;
    }
    await render(
      <QueryClientProvider client={client}>
        <Slow />
      </QueryClientProvider>,
    );

    await sleep(600);

    expect(screen.getByText('loaded')).toBeTruthy();
    expect(consoleError).not.toHaveBeenCalled();
  });
});
