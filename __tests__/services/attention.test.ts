import { getAttentionItems } from '../../src/services/attention';

const NOW = 1_760_000_000_000;
const MINUTE = 60 * 1000;

const console = (id: string, name: string, status: 'disponible' | 'en_juego' = 'en_juego') => ({
  id,
  name,
  status,
});
const session = (
  id: string,
  consoleId: string,
  startedMinutesAgo: number,
  durationMin: number,
) => ({
  id,
  consoleId,
  startedAt: NOW - startedMinutesAgo * MINUTE,
  endedAt: null,
  durationMs: durationMin * MINUTE,
  status: 'activa' as const,
});

describe('getAttentionItems', () => {
  it('lists nothing when no console needs attention', () => {
    const items = getAttentionItems(
      [console('c1', 'MAQ #1', 'disponible'), console('c2', 'MAQ #2')],
      [session('s2', 'c2', 5, 60)],
      NOW,
    );

    expect(items).toEqual([]);
  });

  it('lists the consoles to charge, with expired time and about to end, most urgent first', () => {
    const consoles = [
      console('c1', 'MAQ #1'),
      console('c2', 'MAQ #2'),
      console('c3', 'MAQ #3'),
      console('c4', 'MAQ #4'),
    ];
    const pending = { ...session('s4', 'c4', 70, 60), status: 'finalizada' as const, endedAt: NOW };

    const items = getAttentionItems(
      consoles,
      [
        session('s1', 'c1', 57, 60),
        session('s2', 'c2', 5, 60),
        session('s3', 'c3', 61, 60),
        pending,
      ],
      NOW,
    );

    expect(items.map((i) => [i.consoleName, i.state, i.sessionId])).toEqual([
      ['MAQ #4', 'por_cobrar', 's4'],
      ['MAQ #3', 'tiempo_cumplido', 's3'],
      ['MAQ #1', 'por_terminar', 's1'],
    ]);
  });

  it('keeps the console order inside the same state', () => {
    const items = getAttentionItems(
      [console('c1', 'MAQ #2'), console('c2', 'MAQ #10')],
      [session('s1', 'c1', 62, 60), session('s2', 'c2', 63, 60)],
      NOW,
    );

    expect(items.map((i) => i.consoleName)).toEqual(['MAQ #2', 'MAQ #10']);
  });
});
