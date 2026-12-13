import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Button } from './button.tsx';
import {
  designInitialFocus,
  focusDesignInitial,
  markOpenFocus,
} from './initial-focus.ts';

function surfaceOf(children: React.ReactNode) {
  render(<div data-testid="surface">{children}</div>);
  return screen.getByTestId('surface');
}

describe('designInitialFocus (the design focus manager)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('prefers a marked element', () => {
    const surface = surfaceOf(
      <>
        <input aria-label="Name" />
        <Button data-autofocus>Go</Button>
      </>,
    );
    expect(designInitialFocus(surface)).toBe(screen.getByRole('button', { name: 'Go' }));
  });

  it('takes the first text field on a fine pointer, skipping checkboxes and read-only ones', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === '(pointer: fine)',
    }));
    const surface = surfaceOf(
      <>
        <button type="button">Close</button>
        <input type="checkbox" aria-label="Agree" />
        <input aria-label="Locked" readOnly />
        <input aria-label="Name" />
      </>,
    );
    expect(designInitialFocus(surface)).toBe(
      screen.getByRole('textbox', { name: 'Name' }),
    );
  });

  it('skips the fields on a touch screen (its keyboard would cover the sheet)', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    const surface = surfaceOf(
      <>
        <input aria-label="Name" />
        <Button>Save</Button>
      </>,
    );
    expect(designInitialFocus(surface)).toBe(
      screen.getByRole('button', { name: 'Save' }),
    );
  });

  it('else the primary action, never the ×', () => {
    const surface = surfaceOf(
      <>
        <button type="button" aria-label="Close" />
        <Button variant="outline">Cancel</Button>
        <Button>Continue</Button>
      </>,
    );
    expect(designInitialFocus(surface)).toBe(
      screen.getByRole('button', { name: 'Continue' }),
    );
  });

  it('else the surface itself, made focusable', () => {
    const surface = surfaceOf(<button type="button" aria-label="Close" />);
    const event = new Event('focus-outside', { cancelable: true });
    surface.addEventListener('focus-outside', focusDesignInitial);
    surface.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(surface).toHaveAttribute('tabindex', '-1');
    expect(surface).toHaveFocus();
  });
});

describe('markOpenFocus', () => {
  it('keeps the mark when focus comes straight back, drops it when focus moves on', () => {
    vi.useFakeTimers();
    render(
      <>
        <button type="button">Cancel</button>
        <button type="button">Trigger</button>
      </>,
    );
    const cancel = screen.getByRole('button', { name: 'Cancel' });
    const trigger = screen.getByRole('button', { name: 'Trigger' });
    cancel.focus();
    markOpenFocus(cancel);
    // A closing menu steals focus, the dialog's trap hands it back.
    trigger.focus();
    cancel.focus();
    vi.runAllTimers();
    expect(cancel).toHaveAttribute('data-open-focus');
    trigger.focus();
    vi.runAllTimers();
    expect(cancel).not.toHaveAttribute('data-open-focus');
    vi.useRealTimers();
  });
});
