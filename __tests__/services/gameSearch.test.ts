import { searchGames } from '../../src/services/gameSearch';

const games = [
  { name: 'Pokémon Escarlata', consoles: ['MAQ #5'] },
  { name: 'EA Sports FC 25', consoles: ['MAQ #2', 'MAQ #3', 'MAQ #4'] },
  { name: 'Mario Kart 8 Deluxe', consoles: ['MAQ #5'] },
];

describe('searchGames (HU-016)', () => {
  it('ignora mayúsculas y tildes y acepta coincidencia parcial', () => {
    expect(searchGames('  POKEMON ', games).map((g) => g.name)).toEqual(['Pokémon Escarlata']);
    expect(searchGames('kart', games).map((g) => g.name)).toEqual(['Mario Kart 8 Deluxe']);
  });

  it('devuelve todas las consolas de un juego', () => {
    expect(searchGames('fc 25', games)[0]?.consoles).toEqual(['MAQ #2', 'MAQ #3', 'MAQ #4']);
  });

  it('devuelve una lista vacía cuando no hay coincidencias', () => {
    expect(searchGames('zelda', games)).toEqual([]);
  });

  it('no devuelve todo el catálogo cuando la búsqueda está vacía', () => {
    const many = Array.from({ length: 25 }, (_, i) => ({ name: `Juego ${i}` }));

    expect(searchGames('   ', many)).toHaveLength(20);
  });
});
