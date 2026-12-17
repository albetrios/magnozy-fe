import { render, screen } from '@testing-library/react';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './select.tsx';

describe('Select', () => {
  it('renders a themed trigger with its value', () => {
    render(
      <Select defaultValue="text">
        <SelectTrigger aria-label="Property type">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="text">Text</SelectItem>
          <SelectItem value="number">Number</SelectItem>
        </SelectContent>
      </Select>,
    );
    const trigger = screen.getByRole('combobox', { name: 'Property type' });
    expect(trigger).toHaveAttribute('data-slot', 'select-trigger');
    expect(trigger).toHaveClass('rounded-md', 'w-full');
    expect(trigger).toHaveTextContent('Text');
  });
});
