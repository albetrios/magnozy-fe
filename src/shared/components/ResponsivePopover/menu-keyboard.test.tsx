import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { focusFirstMenuItem, handleMenuKey, menuItems } from './menu-keyboard.ts';

function renderMenu(onClose = vi.fn()) {
  render(
    <div
      role="menu"
      aria-label="You"
      tabIndex={-1}
      onKeyDown={(e) => handleMenuKey(e, onClose)}
    >
      <div aria-hidden="true">C</div>
      <button type="button" role="menuitem" tabIndex={-1}>
        Profile
      </button>
      <button type="button" role="menuitem" tabIndex={-1}>
        <span aria-hidden="true">S</span>
        Security
      </button>
      <button type="button" role="menuitem" tabIndex={-1} disabled>
        Billing
      </button>
      <div role="group">
        <button type="button" role="menuitemradio" aria-checked="true" tabIndex={-1}>
          Light
        </button>
      </div>
      <div role="separator" />
      <button type="button" role="menuitem" tabIndex={-1}>
        Sign out
      </button>
    </div>,
  );
  return { menu: screen.getByRole('menu'), onClose };
}

function item(name: string): HTMLElement {
  const found = [
    ...screen.getAllByRole('menuitem'),
    ...screen.getAllByRole('menuitemradio'),
  ].find((el) => el.textContent?.endsWith(name));
  if (!found) throw new Error(`no item ${name}`);
  return found;
}

describe('menu keyboard (D78)', () => {
  it('lists the enabled items in order, radios included', () => {
    const { menu } = renderMenu();
    expect(menuItems(menu).map((el) => el.textContent)).toEqual([
      'Profile',
      'SSecurity',
      'Light',
      'Sign out',
    ]);
  });

  it('opens on the first item', () => {
    const { menu } = renderMenu();
    focusFirstMenuItem(menu.parentElement);
    expect(item('Profile')).toHaveFocus();
  });

  it('moves with the arrows (wrapping, skipping disabled rows), Home and End', () => {
    const { menu } = renderMenu();
    item('Profile').focus();
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(item('Security')).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(item('Light')).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'End' });
    expect(item('Sign out')).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(item('Profile')).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'ArrowUp' });
    expect(item('Sign out')).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'Home' });
    expect(item('Profile')).toHaveFocus();
  });

  it('jumps to the next item that starts with a typed letter, shown words only', () => {
    const { menu } = renderMenu();
    item('Profile').focus();
    fireEvent.keyDown(menu, { key: 's' });
    expect(item('Security')).toHaveFocus();
    fireEvent.keyDown(menu, { key: 's' });
    expect(item('Sign out')).toHaveFocus();
  });

  it('closes on Tab', () => {
    const { menu, onClose } = renderMenu();
    item('Profile').focus();
    fireEvent.keyDown(menu, { key: 'Tab' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
