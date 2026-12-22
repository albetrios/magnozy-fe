import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { drawerFieldErrorId } from '@/shared/components/DrawerField/index.ts';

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
    const control = screen.getByLabelText('Link name');
    // The drawer fields' error id, read once through the described control: no live region.
    expect(message.id).toBe(drawerFieldErrorId(control.id));
    expect(control).toHaveAccessibleDescription('Use letters');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('describes nothing while there is no error', () => {
    render(
      <Field label="Link name">
        {(id, errorId) => <input id={id} aria-describedby={errorId} />}
      </Field>,
    );
    expect(screen.getByLabelText('Link name')).not.toHaveAttribute('aria-describedby');
  });
});
