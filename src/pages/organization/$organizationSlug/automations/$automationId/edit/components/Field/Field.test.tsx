import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Field } from './Field.tsx';

describe('Field', () => {
  it('ties the label to the control', () => {
    render(<Field label="Post ID">{(id) => <input id={id} />}</Field>);
    expect(screen.getByLabelText('Post ID')).toBeInTheDocument();
  });

  it('shows the error under the control, which it describes', () => {
    render(
      <Field label="Link name" error="Use letters" errorTestId="field-error">
        {(id, errorId) => <input id={id} aria-describedby={errorId} />}
      </Field>,
    );
    const message = screen.getByTestId('field-error');
    expect(message).toHaveAttribute('role', 'alert');
    expect(screen.getByLabelText('Link name')).toHaveAttribute(
      'aria-describedby',
      message.id,
    );
  });
});
