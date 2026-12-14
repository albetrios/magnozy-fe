import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Megaphone, MessageCircle, Users, Zap } from '@/shared/icons/index.ts';
import type { ShellNav, ShellNavEntry } from '@/shared/layouts/AppLayout/shell-nav.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { Dock } from './Dock.tsx';

function entry(
  section: ShellNavEntry['section'],
  icon: ShellNavEntry['icon'],
): ShellNavEntry {
  return {
    id: section,
    to: '/',
    section,
    icon,
    labelNs: 'app',
    labelKey: `sections.${section}.label`,
    tone: 'lavender',
  };
}

const ITEMS = [
  entry('automations', Zap),
  entry('inbox', MessageCircle),
  entry('audience', Users),
  entry('broadcasts', Megaphone),
];

describe('Dock (launch §3.2)', () => {
  it('holds two items, the raised "+", then two items', async () => {
    const nav: ShellNav = { items: ITEMS, current: ITEMS[1] ?? null };
    renderWithProviders(<Dock nav={nav} organizationSlug="acme" />);
    const bar = await screen.findByTestId('mobile-bottom-bar');
    const order = Array.from(bar.querySelectorAll('[data-testid]')).map((node) =>
      node.getAttribute('data-testid'),
    );
    expect(order).toEqual([
      'nav-automations',
      'nav-inbox',
      'dock-new-automation',
      'nav-audience',
      'nav-broadcasts',
    ]);
    expect(screen.getByTestId('nav-inbox')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByTestId('dock-new-automation')).toHaveAccessibleName(/./);
  });

  it('publishes its height through the mobile-nav slot', async () => {
    renderWithProviders(
      <Dock nav={{ items: ITEMS, current: null }} organizationSlug="acme" />,
    );
    expect(
      (await screen.findByTestId('mobile-bottom-bar')).parentElement,
    ).toHaveAttribute('data-slot', 'mobile-nav');
  });
});
