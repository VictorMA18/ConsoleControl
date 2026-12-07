import { fireEvent, render, screen } from '@testing-library/react-native';

import { MaintenanceNotice } from '../../src/components/MaintenanceNotice';

describe('MaintenanceNotice (HU-014)', () => {
  it('uses the singular for one pending maintenance', async () => {
    await render(<MaintenanceNotice count={1} onPress={jest.fn()} />);

    expect(screen.getByText('1 mantenimiento pendiente')).toBeTruthy();
  });

  it('uses the plural for several pending maintenances', async () => {
    await render(<MaintenanceNotice count={3} onPress={jest.fn()} />);

    expect(screen.getByText('3 mantenimientos pendientes')).toBeTruthy();
  });

  it('takes the user to the Salud tab when pressed', async () => {
    const onPress = jest.fn();
    await render(<MaintenanceNotice count={2} onPress={onPress} />);

    await fireEvent.press(screen.getByTestId('aviso-mantenimiento'));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
