import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { pickerTestIds } from '@/shared/components/Picker/index.ts';
import { Calendar, UserPlus, Wallet } from '@/shared/icons/index.ts';
import type {
  SectionBarEntry,
  SectionBarNav,
} from '@/shared/layouts/AppLayout/section-bar-nav.ts';
import { LAYOUT_NS } from '@/shared/layouts/layout.constants.ts';
import { axeForDialog } from '@/tests/utils/axe-for-dialog.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { PinnedTabs } from './PinnedTabs.tsx';

const MORE = pickerTestIds('nav-more');

/** A pinned section; its label key reads back as the label (no such key exists). */
function pin(
  id: string,
  label: string,
  icon: SectionBarEntry['icon'],
  tone: SectionBarEntry['tone'],
): SectionBarEntry {
  return {
    id,
    to: `/organization/$organizationSlug/${id}`,
    section: null,
    icon,
    labelNs: LAYOUT_NS,
    labelKey: label,
    tone,
    descriptionKey: null,
  };
}

const PINS = [
  pin('overview', 'Overview', Calendar, 'sky'),
  pin('members', 'Members', UserPlus, 'lavender'),
  pin('billing', 'Billing', Wallet, 'peach'),
];

const NAV: SectionBarNav = {
  entries: PINS,
  pinned: PINS,
  current: null,
  currentUnpinned: false,
  canPin: true,
  isPinned: () => true,
  togglePin: () => {},
};

/** Room for the first tab and "More" only: the other two pins fold. */
function renderTabs(available: number | null = 260) {
  return renderWithProviders(
    <nav aria-label="Pinned sections">
      <PinnedTabs
        nav={NAV}
        organizationSlug="acme"
        available={available}
        fontFamily="sans-serif"
      />
    </nav>,
  );
}

describe('PinnedTabs — the lens', () => {
  function renderCurrent(current: SectionBarEntry | null) {
    return renderWithProviders(
      <nav aria-label="Pinned sections" className="relative isolate">
        <PinnedTabs
          nav={{ ...NAV, current }}
          organizationSlug="acme"
          available={null}
          fontFamily="sans-serif"
        />
      </nav>,
    );
  }

  it('lays one lens in the current section’s tone before the tabs', async () => {
    renderCurrent(PINS[1] ?? null);
    const members = await screen.findByTestId('nav-members');
    expect(members).toHaveAttribute('aria-current', 'page');
    const lens = members.parentElement?.firstElementChild;
    expect(lens).toHaveAttribute('data-slot', 'selection-glide');
    expect(lens).toHaveClass('rounded-lg', 'bg-tone-lavender');
    // No layout in jsdom: the tab keeps its own tint.
    expect(members).toHaveClass('bg-tone-lavender');
  });

  it('keeps an untinted lens when no pinned section is current', async () => {
    renderCurrent(null);
    const overview = await screen.findByTestId('nav-overview');
    const lens = overview.parentElement?.firstElementChild;
    expect(lens).toHaveAttribute('data-slot', 'selection-glide');
    expect(lens?.className).not.toMatch(/\bbg-tone-/);
  });
});

describe('PinnedTabs', () => {
  it('shows every pin as a tab until the space is measured', async () => {
    const { container } = renderTabs(null);
    expect(await screen.findByTestId('nav-overview')).toBeInTheDocument();
    expect(screen.getByTestId('nav-members')).toBeInTheDocument();
    expect(screen.getByTestId('nav-billing')).toBeInTheDocument();
    expect(screen.queryByTestId('nav-more')).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('folds the pins that do not fit into "More", a menu that opens the section', async () => {
    const user = userEvent.setup();
    const { router } = renderTabs();
    expect(await screen.findByTestId('nav-overview')).toBeInTheDocument();
    expect(screen.queryByTestId('nav-members')).not.toBeInTheDocument();

    await user.click(screen.getByTestId('nav-more'));
    const panel = await screen.findByTestId(MORE.panel);
    // A menu: the folded sections, no check column.
    expect(screen.getByTestId(MORE.option('members'))).toHaveTextContent('Members');
    expect(screen.getByTestId(MORE.option('billing'))).not.toHaveAttribute(
      'aria-checked',
    );
    expect(await axeForDialog(panel)).toHaveNoViolations();

    await user.click(screen.getByTestId(MORE.option('billing')));
    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/organization/acme/billing'),
    );
  });
});
