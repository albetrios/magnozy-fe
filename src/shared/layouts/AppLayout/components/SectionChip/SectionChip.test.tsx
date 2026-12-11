import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { House } from '@/shared/icons/index.ts';
import type { SectionBarEntry } from '@/shared/layouts/AppLayout/section-bar-nav.ts';

import { SectionChip } from './SectionChip.tsx';

const today: SectionBarEntry = {
  id: 'dashboard',
  to: '/organization/$organizationSlug/dashboard',
  section: 'dashboard',
  icon: House,
  labelNs: 'app',
  labelKey: 'sections.dashboard.label',
  tone: 'butter',
  descriptionKey: 'sections.dashboard.description',
};

describe('SectionChip', () => {
  it('names the current room in its tone, phone only', async () => {
    const { container } = render(<SectionChip entry={today} />);
    const chip = screen.getByTestId('section-chip');
    expect(chip).toHaveTextContent('Dashboard');
    expect(chip.className).toContain('bg-tone-butter');
    expect(chip.className).toContain('md:hidden');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('is the header item that gives way on a narrow phone: it shrinks and ellipsizes (L-64)', () => {
    render(<SectionChip entry={today} />);
    const chip = screen.getByTestId('section-chip');
    expect(chip).toHaveClass('min-w-0', 'flex-initial');
    expect(chip).not.toHaveClass('flex-none');
    expect(chip).toHaveAttribute('title', 'Dashboard');
    expect(chip.firstElementChild).toHaveClass('truncate');
  });

  it('draws nothing outside a room', () => {
    const { container } = render(<SectionChip entry={null} />);
    expect(container).toBeEmptyDOMElement();
  });
});
