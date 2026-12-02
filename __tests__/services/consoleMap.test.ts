import { countByState, getConsoleMap } from '../../src/services/consoleMap';

const NOW = 1_760_000_000_000;
const MINUTE = 60 * 1000;

const console = (id: string, name: string, status = 'en_juego' as const) => ({ id, name, status });

describe('getConsoleMap (T14)', () => {
  it('gives every console its state and short label, keeping the order', () => {
    const map = getConsoleMap(
      [
        console('c1', 'MAQ #1', 'disponible' as never),
        console('c2', 'MAQ #2'),
        console('c3', 'MAQ #10', 'averiado' as never),
      ],
      [
        {
          id: 's2',
          consoleId: 'c2',
          startedAt: NOW - 61 * MINUTE,
          endedAt: null,
          durationMs: 60 * MINUTE,
          status: 'activa',
        },
      ],
      NOW,
    );

    expect(map).toEqual([
      { consoleId: 'c1', name: 'MAQ #1', short: '1', state: 'disponible', sessionId: null },
      { consoleId: 'c2', name: 'MAQ #2', short: '2', state: 'tiempo_cumplido', sessionId: 's2' },
      { consoleId: 'c3', name: 'MAQ #10', short: '10', state: 'averiado', sessionId: null },
    ]);
  });

  it('uses the whole name when it has no number', () => {
    const [item] = getConsoleMap([console('c1', 'Retro', 'disponible' as never)], [], NOW);

    expect(item?.short).toBe('Retro');
  });
});

describe('countByState (T14)', () => {
  it('counts every state, zeros included, in the order of the legend', () => {
    expect(countByState(['disponible', 'por_cobrar', 'disponible'])).toEqual([
      ['disponible', 2],
      ['en_juego', 0],
      ['por_terminar', 0],
      ['tiempo_cumplido', 0],
      ['por_cobrar', 1],
      ['mantenimiento', 0],
      ['averiado', 0],
    ]);
  });
});
