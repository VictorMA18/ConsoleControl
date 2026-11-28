import { SYNC_TABLES } from '../../src/sync/types';

const { readFileSync } = process.getBuiltinModule('node:fs');

describe('synchronized tables', () => {
  it('every one of them exists in the cloud schema with row level security', () => {
    const schema = readFileSync('supabase/schema.sql', 'utf8');

    for (const table of SYNC_TABLES) {
      expect(schema).toContain(`create table if not exists public.${table} (`);
      expect(schema).toContain(`alter table public.${table} enable row level security;`);
    }
  });

  it('sends the catalog after the tables it references (HU-016)', () => {
    const position = (table: (typeof SYNC_TABLES)[number]) => SYNC_TABLES.indexOf(table);

    expect(position('game_consoles')).toBeGreaterThan(position('games'));
    expect(position('games')).toBeGreaterThan(position('consoles'));
  });
});
