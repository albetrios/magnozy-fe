import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { SettingsField, SettingsSaveBar } from './SettingsField.tsx';

describe('SettingsField', () => {
  it('labels its control and shows the hint', async () => {
    const { container } = render(
      <SettingsField label="Name" htmlFor="name" hint="Shown to your team.">
        <input id="name" data-testid="name-input" />
      </SettingsField>,
    );
    expect(screen.getByLabelText('Name')).toBe(screen.getByTestId('name-input'));
    expect(screen.getByText('Shown to your team.')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows the error as an alert in place of the hint', () => {
    render(
      <SettingsField
        label="Name"
        htmlFor="name"
        hint="Shown to your team."
        error="Your name can't be empty."
      >
        <input id="name" />
      </SettingsField>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent("Your name can't be empty.");
    expect(screen.queryByText('Shown to your team.')).not.toBeInTheDocument();
  });
});

describe('SettingsSaveBar', () => {
  it('stays disabled until there is something to save', () => {
    render(<SettingsSaveBar label="Save" enabled={false} testId="save" />);
    expect(screen.getByTestId('save')).toBeDisabled();
  });

  it('runs its click when enabled and announces the hint', async () => {
    const onClick = vi.fn();
    render(
      <SettingsSaveBar
        label="Save"
        enabled
        type="button"
        hint="You have unsaved changes."
        onClick={onClick}
        testId="save"
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.getByText('You have unsaved changes.')).toHaveAttribute(
      'aria-live',
      'polite',
    );
  });

  it('is a submit button by default', () => {
    render(<SettingsSaveBar label="Save" enabled testId="save" />);
    expect(screen.getByTestId('save')).toHaveAttribute('type', 'submit');
  });
});
