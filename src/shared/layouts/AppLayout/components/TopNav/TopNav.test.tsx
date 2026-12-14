import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Users, Zap } from '@/shared/icons/index.ts';
import type { ShellNav } from '@/shared/layouts/AppLayout/shell-nav.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { TopNav } from './TopNav.tsx';

const automations = {
  id: 'automations',
  to: '/',
  section: 'automations',
  icon: Zap,
  labelNs: 'app',
  labelKey: 'sections.automations.label',
  tone: 'lavender',
} as const;
const audience = {
  ...automations,
  id: 'audience',
  // Its own destination: two items on one `to` would both read as the active link.
  to: '/audience',
  section: 'audience',
  icon: Users,
  labelKey: 'sections.audience.label',
  tone: 'mint',
} as const;

describe('TopNav (launch §3.2)', () => {
  it('marks the current item and keeps the others named', async () => {
    const nav: ShellNav = { items: [automations, audience], current: automations };
    renderWithProviders(<TopNav nav={nav} organizationSlug="acme" />);
    expect(await screen.findByTestId('nav-automations')).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByTestId('nav-audience')).not.toHaveAttribute('aria-current');
    expect(screen.getByTestId('nav-audience')).toHaveAccessibleName(/./);
  });

  it('shows the live count on Automations and hides a count of 0', async () => {
    const nav: ShellNav = { items: [automations, audience], current: null };
    renderWithProviders(
      <TopNav
        nav={nav}
        organizationSlug="acme"
        counts={{
          automations: { count: 4, kind: 'live' },
          audience: { count: 0, kind: 'unread' },
        }}
      />,
    );
    expect(await screen.findByTestId('nav-badge-live')).toHaveTextContent('4');
    expect(screen.getByTestId('nav-automations')).toHaveAccessibleName(
      /4 live automations/,
    );
    expect(screen.queryByTestId('nav-badge-unread')).toBeNull();
  });
});
