import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import type { ReactElement } from 'react';

import CatalogAdminScreen from '../../app/catalogo/gestion';
import CatalogScreen from '../../app/catalogo/index';
import { listConsoles } from '../../src/services/consoleService';
import {
  addGame,
  type CatalogGame,
  editGame,
  listCatalog,
  removeGame,
} from '../../src/services/gameService';

jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn(), back: jest.fn() }) }));
jest.mock('../../src/services/consoleService', () => ({ listConsoles: jest.fn() }));
jest.mock('../../src/services/gameService', () => ({
  listCatalog: jest.fn(),
  addGame: jest.fn(async () => ({ ok: true })),
  removeGame: jest.fn(async () => undefined),
  editGame: jest.fn(async () => ({ ok: true })),
}));

const SWITCH = 'fb64a232-3044-4929-99c9-8a0c7203cdac';
const mario: CatalogGame = {
  id: 'mario',
  name: 'Mario Kart 8 Deluxe',
  consoles: [{ id: SWITCH, name: 'MAQ #5', consoleType: 'switch' }],
};
const forza: CatalogGame = {
  id: 'forza',
  name: 'Forza Horizon 5',
  consoles: [{ id: 'xbox', name: 'MAQ #4', consoleType: 'xbox' }],
};

let client: QueryClient;

beforeEach(() => {
  jest.clearAllMocks();
  client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { gcTime: 0 } },
  });
  jest.mocked(listCatalog).mockResolvedValue([forza, mario]);
  jest.mocked(listConsoles).mockResolvedValue([
    {
      id: SWITCH,
      name: 'MAQ #5',
      consoleType: 'switch',
      status: 'disponible',
      usageMinutes: 0,
      createdAt: 0,
      updatedAt: 0,
      syncStatus: 'pendiente',
      operationalControllers: 6,
    },
  ]);
});

afterEach(() => client.clear());

async function open(element: ReactElement) {
  await render(<QueryClientProvider client={client}>{element}</QueryClientProvider>);
  await screen.findByText('Forza Horizon 5');
  // The virtualized list schedules one more render batch ~50 ms after it mounts. Waiting for it
  // inside act keeps that update from landing outside the test (the act() warning).
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 60));
  });
}

describe('catalog screen (HU-016)', () => {
  it('filters while typing and shows where the game is', async () => {
    await open(<CatalogScreen />);

    await fireEvent.changeText(screen.getByTestId('buscar-juego'), 'kart');

    expect(screen.getByText('Mario Kart 8 Deluxe')).toBeTruthy();
    expect(screen.getByText('MAQ #5')).toBeTruthy();
    expect(screen.queryByText('Forza Horizon 5')).toBeNull();
  });
});

// T18 and T19 (Fase 4): VN asked for a primary «Gestionar juegos» button always visible at the
// bottom, and for no «example data» marks in either screen.
describe('catalog screen layout (Fase 4)', () => {
  it('keeps «Gestionar juegos» fixed below the list, outside the scroll', async () => {
    await open(<CatalogScreen />);

    const button = screen.getByTestId('gestionar-catalogo');
    expect(screen.getByTestId('catalogo-lista')).not.toContainElement(button);
    expect(screen.getByTestId('catalogo-pie')).toContainElement(button);
  });

  it('does not mark any game as an example', async () => {
    await open(<CatalogScreen />);

    expect(screen.queryByText(/ejemplo/i)).toBeNull();
  });
});

// T20 (Fase 4): opening the catalog was slow because every game, with one platform badge (two SVGs)
// per console, was drawn at once. The list draws only the first games and the rest while scrolling.
describe('catalog screen speed (Fase 4)', () => {
  it('draws only the first games when it opens', async () => {
    const many: CatalogGame[] = Array.from({ length: 20 }, (_, i) => ({
      id: `game-${i + 1}`,
      name: `Juego ${String(i + 1).padStart(2, '0')}`,
      consoles: [{ id: SWITCH, name: 'MAQ #5', consoleType: 'switch' }],
    }));
    jest.mocked(listCatalog).mockResolvedValue(many);

    await render(
      <QueryClientProvider client={client}>
        <CatalogScreen />
      </QueryClientProvider>,
    );
    await screen.findByText('Juego 01');

    expect(screen.queryByText('Juego 20')).toBeNull();
  });
});

describe('game management screen (HU-016)', () => {
  it('shows the list first, without any example data notice', async () => {
    await open(<CatalogAdminScreen />);

    expect(screen.getByText('Mario Kart 8 Deluxe')).toBeTruthy();
    expect(screen.queryByText(/ejemplo/i)).toBeNull();
    expect(screen.queryByTestId('nombre-juego')).toBeNull();
  });

  it('asks for confirmation and removes nothing when cancelled', async () => {
    await open(<CatalogAdminScreen />);

    await fireEvent.press(screen.getByTestId('quitar-juego-forza'));
    expect(screen.getByText('Quitar juego')).toBeTruthy();
    await fireEvent.press(screen.getByText('Cancelar'));

    expect(removeGame).not.toHaveBeenCalled();
  });

  it('removes the chosen game after confirming', async () => {
    await open(<CatalogAdminScreen />);

    await fireEvent.press(screen.getByTestId('quitar-juego-forza'));
    await fireEvent.press(screen.getByTestId('confirmar'));

    await waitFor(() => expect(removeGame).toHaveBeenCalledTimes(1));
    expect(jest.mocked(removeGame).mock.calls[0]?.[0]).toBe('forza');
  });

  it('does not save an empty form and says what is missing', async () => {
    await open(<CatalogAdminScreen />);
    await fireEvent.press(screen.getByTestId('vista-agregar'));

    await fireEvent.press(screen.getByTestId('agregar-juego'));

    expect(await screen.findByText('Escribe el nombre del juego')).toBeTruthy();
    expect(screen.getByText('Elige al menos una consola')).toBeTruthy();
    expect(addGame).not.toHaveBeenCalled();
  });

  it('saves a valid game and goes back to the list', async () => {
    await open(<CatalogAdminScreen />);
    await fireEvent.press(screen.getByTestId('vista-agregar'));

    await fireEvent.changeText(screen.getByTestId('nombre-juego'), 'Zelda');
    await fireEvent.press(screen.getByTestId(`juego-consola-${SWITCH}`));
    await fireEvent.press(screen.getByTestId('agregar-juego'));

    expect(await screen.findByTestId('buscar-en-gestion')).toBeTruthy();
    expect(jest.mocked(addGame).mock.calls[0]?.[0]).toEqual({
      name: 'Zelda',
      consoleIds: [SWITCH],
    });
  });
});

// T23 (Fase 4): VN asked to edit the games of the catalog (name and consoles).
describe('game editing (Fase 4)', () => {
  async function editMario() {
    await open(<CatalogAdminScreen />);
    await fireEvent.press(screen.getByTestId('editar-juego-mario'));
  }

  it('opens the chosen game in the form with its name and consoles', async () => {
    await editMario();

    expect(screen.getByText('Editar juego')).toBeTruthy();
    expect(screen.getByTestId('nombre-juego').props.value).toBe('Mario Kart 8 Deluxe');
    expect(screen.getByTestId(`juego-consola-${SWITCH}`)).toBeChecked();
  });

  it('saves the changes of the edited game and goes back to the list', async () => {
    await editMario();

    await fireEvent.changeText(screen.getByTestId('nombre-juego'), 'Mario Kart 8');
    await fireEvent.press(screen.getByTestId('guardar-juego'));

    expect(await screen.findByTestId('buscar-en-gestion')).toBeTruthy();
    expect(jest.mocked(editGame).mock.calls[0]).toEqual([
      'mario',
      { name: 'Mario Kart 8', consoleIds: [SWITCH] },
    ]);
    expect(addGame).not.toHaveBeenCalled();
  });

  it('keeps its own name without calling it a duplicate', async () => {
    await editMario();

    await fireEvent.press(screen.getByTestId('guardar-juego'));

    await waitFor(() => expect(editGame).toHaveBeenCalledTimes(1));
    expect(screen.queryByText('Ese juego ya está en el catálogo')).toBeNull();
  });

  it('does not take the name of another game', async () => {
    await editMario();

    await fireEvent.changeText(screen.getByTestId('nombre-juego'), 'forza horizon 5');
    await fireEvent.press(screen.getByTestId('guardar-juego'));

    expect(await screen.findByText('Ese juego ya está en el catálogo')).toBeTruthy();
    expect(editGame).not.toHaveBeenCalled();
  });
});
