import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { House, UserPlus } from '@/shared/icons/index.ts';
import type {
  SectionBarEntry,
  SectionBarNav,
} from '@/shared/layouts/AppLayout/section-bar-nav.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { AllSectionsList, AllSectionsSheet } from './AllSections.tsx';

/** The real Dashboard section, and a second entry so pinning has something to contrast. */
const dashboard: SectionBarEntry = {
  id: 'dashboard',
  to: '/organization/$organizationSlug/dashboard',
  section: 'dashboard',
  icon: House,
  labelNs: 'app',
  labelKey: 'sections.dashboard.label',
  tone: 'sky',
  descriptionKey: 'sections.dashboard.description',
};
const settingsEntry = {
  ...dashboard,
  id: 'settings',
  to: '/organization/$organizationSlug/settings',
  icon: UserPlus,
  labelNs: 'layout',
  labelKey: 'app.settings',
  tone: 'lavender',
  descriptionKey: 'app.settings',
} as SectionBarEntry;

function navWith(overrides: Partial<SectionBarNav> = {}): SectionBarNav {
  return {
    entries: [dashboard, settingsEntry],
    pinned: [settingsEntry],
    current: dashboard,
    currentUnpinned: true,
    isPinned: (entry) => entry === settingsEntry,
    togglePin: vi.fn(),
    ...overrides,
  };
}

describe('AllSectionsList', () => {
  it('lists the sections with their descriptions and marks the current one', async () => {
    renderWithProviders(
      <AllSectionsList nav={navWith()} organizationSlug="acme" onNavigate={vi.fn()} />,
    );
    const current = await screen.findByTestId('all-sections-dashboard');
    expect(current).toHaveAttribute('aria-current', 'page');
    expect(current).toHaveTextContent('Nothing here yet');
    expect(screen.getByTestId('all-sections-settings')).not.toHaveAttribute(
      'aria-current',
    );
    expect(screen.getByText('Pin to keep in the bar')).toBeInTheDocument();
  });

  it('toggles a pin and names the action for each section', async () => {
    const user = userEvent.setup();
    const nav = navWith();
    renderWithProviders(
      <AllSectionsList nav={nav} organizationSlug="acme" onNavigate={vi.fn()} />,
    );
    const pinDashboard = await screen.findByRole('button', {
      name: 'Pin to bar · Dashboard',
    });
    expect(pinDashboard).toHaveAttribute('aria-pressed', 'false');
    expect(
      screen.getByRole('button', { name: 'Unpin from bar · Settings' }),
    ).toHaveAttribute('aria-pressed', 'true');
    await user.click(pinDashboard);
    expect(nav.togglePin).toHaveBeenCalledWith(dashboard);
  });

  it('has no axe violations', async () => {
    const { container } = renderWithProviders(
      <AllSectionsList nav={navWith()} organizationSlug="acme" onNavigate={vi.fn()} />,
    );
    await screen.findByTestId('all-sections-dashboard');
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('AllSectionsSheet', () => {
  it('opens as a titled bottom sheet', async () => {
    renderWithProviders(
      <AllSectionsSheet
        nav={navWith()}
        organizationSlug="acme"
        open
        onOpenChange={vi.fn()}
      />,
    );
    const sheet = await screen.findByTestId('all-sections-sheet');
    expect(within(sheet).getByText('All sections')).toHaveClass('sr-only');
    expect(within(sheet).getByTestId('all-sections-settings')).toBeInTheDocument();
  });
});
