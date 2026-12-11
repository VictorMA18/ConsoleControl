/* eslint-env jest */
// Reanimated 4 no corre en Jest (su mock oficial falla con este preset). La app solo usa
// Animated.View y useReducedMotion, así que basta con este reemplazo mínimo.
// Las animaciones de entrada y reacomodo (FadeIn, LinearTransition, Keyframe) se reemplazan por un
// objeto encadenable que no hace nada.
jest.mock('react-native-reanimated', () => {
  const { View } = jest.requireActual('react-native');
  const chainable = () => {
    const builder = new Proxy({}, { get: () => () => builder });
    return builder;
  };
  return {
    __esModule: true,
    default: { View },
    useReducedMotion: jest.fn(() => false),
    cubicBezier: () => 'ease-out',
    Easing: { bezier: () => () => 0 },
    ReduceMotion: { System: 'system' },
    FadeIn: chainable(),
    FadeOut: chainable(),
    FadeInDown: chainable(),
    LinearTransition: chainable(),
    Keyframe: function Keyframe() {
      return chainable();
    },
  };
});

// Reloj compartido (useNow): con temporizadores reales avisa cada segundo, y si una prueba tarda
// más de eso el aviso llega fuera de act() y React lo reporta en la salida. Se usa el reloj real,
// pero cada aviso a un componente se envuelve en act(). clockStore no cambia (useNow.test.ts).
jest.mock('./src/hooks/useNow', () => {
  const actual = jest.requireActual('./src/hooks/useNow');
  const { act, useSyncExternalStore } = jest.requireActual('react');
  const subscribe = (listener) => actual.clockStore.subscribe(() => act(() => listener()));
  return {
    ...actual,
    useNow: () => useSyncExternalStore(subscribe, actual.clockStore.getSnapshot),
  };
});

// Teclado: el mock oficial cambia KeyboardAwareScrollView por un ScrollView normal.
jest.mock('react-native-keyboard-controller', () =>
  jest.requireActual('react-native-keyboard-controller/jest'),
);
