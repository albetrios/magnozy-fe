import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { OptionSelect } from './OptionSelect.tsx';

const OPTIONS = [
  { value: 'one', label: 'One day' },
  { value: 'two', label: 'Two days' },
];

describe('OptionSelect', () => {
  it('shows the picked option and reports a new pick', async () => {
    const onChange = vi.fn();
    render(
      <OptionSelect
        value="one"
        options={OPTIONS}
        onChange={onChange}
        aria-label="Wait"
        testId="wait"
      />,
    );
    expect(screen.getByTestId('wait')).toHaveTextContent('One day');
    await userEvent.click(screen.getByTestId('wait'));
    await userEvent.click(await screen.findByRole('option', { name: 'Two days' }));
    expect(onChange).toHaveBeenCalledWith('two');
  });

  it('maps the empty choice to an empty string', async () => {
    const onChange = vi.fn();
    render(
      <OptionSelect
        value="one"
        options={OPTIONS}
        emptyLabel="Any"
        onChange={onChange}
        aria-label="Pick"
        testId="pick"
      />,
    );
    await userEvent.click(screen.getByTestId('pick'));
    await userEvent.click(await screen.findByRole('option', { name: 'Any' }));
    expect(onChange).toHaveBeenCalledWith('');
  });

  it('shows the empty choice when nothing is picked', () => {
    render(
      <OptionSelect
        value=""
        options={OPTIONS}
        emptyLabel="Any"
        onChange={() => {}}
        aria-label="Pick"
        testId="pick"
      />,
    );
    expect(screen.getByTestId('pick')).toHaveTextContent('Any');
  });
});
