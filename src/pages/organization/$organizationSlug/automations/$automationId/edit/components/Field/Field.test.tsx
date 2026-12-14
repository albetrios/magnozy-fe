import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Field } from './Field.tsx';

describe('Field', () => {
  it('ties the label to the control', () => {
    render(<Field label="Post ID">{(id) => <input id={id} />}</Field>);
    expect(screen.getByLabelText('Post ID')).toBeInTheDocument();
  });
});
