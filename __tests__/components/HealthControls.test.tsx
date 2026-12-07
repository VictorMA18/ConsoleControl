import { fireEvent, render, screen } from '@testing-library/react-native';

import { HealthSegmented } from '../../src/components/HealthControls';

const options = [
  { value: 'operativo' as const, label: 'Operativo' },
  { value: 'mantenimiento' as const, label: 'Mantenimiento' },
  { value: 'averiado' as const, label: 'Averiado' },
];

describe('HealthSegmented (HU-012)', () => {
  it('marks only the selected option as checked', async () => {
    await render(<HealthSegmented options={options} selected="averiado" onChange={jest.fn()} />);

    const radios = screen.getAllByRole('radio');
    expect(radios.map((radio) => radio.props.accessibilityState.checked)).toEqual([
      false,
      false,
      true,
    ]);
  });

  it('reports the option the user picks', async () => {
    const onChange = jest.fn();
    await render(<HealthSegmented options={options} selected="operativo" onChange={onChange} />);

    await fireEvent.press(screen.getByText('Mantenimiento'));

    expect(onChange).toHaveBeenCalledWith('mantenimiento');
  });

  it('ignores presses while disabled', async () => {
    const onChange = jest.fn();
    await render(
      <HealthSegmented options={options} selected="operativo" disabled onChange={onChange} />,
    );

    await fireEvent.press(screen.getByText('Averiado'));

    expect(onChange).not.toHaveBeenCalled();
  });

  it('renders the compact variant', async () => {
    await render(
      <HealthSegmented options={options} selected="operativo" compact onChange={jest.fn()} />,
    );

    expect(screen.getAllByRole('radio')).toHaveLength(3);
  });
});
