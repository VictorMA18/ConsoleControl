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

// Actualizaciones que llegan solas con temporizadores reales: el reloj compartido (useNow, cada
// segundo) y los avisos de React Query. Si una prueba tarda (en CI, más de un segundo), llegan
// fuera de act() y React lo reporta. Se envuelven en act() solo cuando el entorno de act está
// activo: mientras waitFor/findBy esperan, Testing Library lo desactiva y act() se quejaría.
// La regresión está en __tests__/jest/actWarnings.test.tsx.
const actIfEnabled = (fn) =>
  globalThis.IS_REACT_ACT_ENVIRONMENT ? jest.requireActual('react').act(fn) : fn();

jest.mock('./src/hooks/useNow', () => {
  const actual = jest.requireActual('./src/hooks/useNow');
  const { useSyncExternalStore } = jest.requireActual('react');
  const subscribe = (listener) => actual.clockStore.subscribe(() => actIfEnabled(listener));
  return {
    ...actual,
    useNow: () => useSyncExternalStore(subscribe, actual.clockStore.getSnapshot),
  };
});

jest
  .requireActual('@tanstack/react-query')
  .notifyManager.setNotifyFunction((fn) => actIfEnabled(fn));

// Teclado: el mock oficial cambia KeyboardAwareScrollView por un ScrollView normal.
jest.mock('react-native-keyboard-controller', () =>
  jest.requireActual('react-native-keyboard-controller/jest'),
);
