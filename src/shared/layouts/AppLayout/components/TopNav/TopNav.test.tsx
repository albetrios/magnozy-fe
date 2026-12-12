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
});
