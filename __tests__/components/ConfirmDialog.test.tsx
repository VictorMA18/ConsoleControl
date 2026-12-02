import { fireEvent, render, screen } from '@testing-library/react-native';
import { Dimensions, StyleSheet } from 'react-native';

import { ConfirmDialog } from '../../src/components/ConfirmDialog';

// The project does not include the Node types, so the built-in module is loaded this way.
const { readdirSync, readFileSync } = process.getBuiltinModule('node:fs');

// Jest runs from the repository root.
function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { recursive: true })
    .map((file: string) => `${dir}/${file}`)
    .filter((file: string) => file.endsWith('.tsx'));
}

const props = {
  title: 'Quitar juego',
  message: '«Zelda» dejará de aparecer en la búsqueda.',
  confirmLabel: 'Quitar',
  onConfirm: jest.fn(),
  onCancel: jest.fn(),
};

describe('ConfirmDialog', () => {
  beforeEach(() => jest.clearAllMocks());

  // Reanimated animations inside a Modal left the dialog half drawn or invisible and crashed the
  // app on Android (NullPointerException in ViewGroup.dispatchDraw). Jest cannot reproduce a native
  // crash, so this guards its cause.
  it('no file that renders a Modal uses Reanimated', () => {
    const modalFiles = [...sourceFiles('app'), ...sourceFiles('src')].filter((file) =>
      /<Modal[\s>]/.test(readFileSync(file, 'utf8')),
    );

    expect(modalFiles).toContain('src/components/ConfirmDialog.tsx');
    expect(
      modalFiles.filter((file) => readFileSync(file, 'utf8').includes('react-native-reanimated')),
    ).toEqual([]);
  });

  it('shows its content every time it opens', async () => {
    await render(<ConfirmDialog {...props} visible={false} />);
    expect(screen.queryByText(props.message)).toBeNull();

    for (let opening = 0; opening < 3; opening += 1) {
      await screen.rerender(<ConfirmDialog {...props} visible />);
      expect(screen.getByText(props.title)).toBeTruthy();
      expect(screen.getByText(props.message)).toBeTruthy();
      await screen.rerender(<ConfirmDialog {...props} visible={false} />);
    }
  });

  it('confirms only with the confirm button', async () => {
    await render(<ConfirmDialog {...props} visible />);

    await fireEvent.press(screen.getByTestId('confirmar'));

    expect(props.onConfirm).toHaveBeenCalledTimes(1);
    expect(props.onCancel).not.toHaveBeenCalled();
  });

  it('cancels without confirming', async () => {
    await render(<ConfirmDialog {...props} visible />);

    await fireEvent.press(screen.getByText('Cancelar'));

    expect(props.onCancel).toHaveBeenCalledTimes(1);
    expect(props.onConfirm).not.toHaveBeenCalled();
  });

  // T16 (Fase 4): on Android the modal starts with an estimated size smaller than the screen and is
  // corrected a moment later; centered in it, the dialog appeared high with space below and then
  // jumped. The backdrop takes the real screen size from the first frame.
  it('lays the backdrop over the whole screen from the first frame', async () => {
    await render(<ConfirmDialog {...props} visible />);

    const { width, height } = Dimensions.get('screen');
    expect(StyleSheet.flatten(screen.getByLabelText('Cerrar diálogo').props.style)).toMatchObject({
      position: 'absolute',
      top: 0,
      left: 0,
      width,
      height,
    });
  });
});
