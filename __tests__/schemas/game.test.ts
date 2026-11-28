import { gameSchemaFor } from '../../src/schemas/game';

const consoleIds = ['fb64a232-3044-4929-99c9-8a0c7203cdac'];
const schema = gameSchemaFor(['Pokémon Escarlata']);

const errorsOf = (input: { name: string; consoleIds: string[] }) =>
  schema.safeParse(input).error?.issues.map((issue) => issue.message) ?? [];

describe('game form (HU-016)', () => {
  it('accepts a new name with at least one console', () => {
    expect(errorsOf({ name: 'Zelda', consoleIds })).toEqual([]);
  });

  it('requires a name', () => {
    expect(errorsOf({ name: '   ', consoleIds })).toContain('Escribe el nombre del juego');
  });

  it('requires at least one console', () => {
    expect(errorsOf({ name: 'Zelda', consoleIds: [] })).toContain('Elige al menos una consola');
  });

  it('rejects a name already in the catalog, ignoring case and accents', () => {
    expect(errorsOf({ name: ' POKEMON escarlata ', consoleIds })).toContain(
      'Ese juego ya está en el catálogo',
    );
  });
});
