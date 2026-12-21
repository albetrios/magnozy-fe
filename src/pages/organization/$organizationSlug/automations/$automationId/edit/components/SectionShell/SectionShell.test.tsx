import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { SectionShell } from './SectionShell.tsx';

describe('SectionShell', () => {
  it('names the section and reports hovers', async () => {
    const onHover = vi.fn();
    renderWithProviders(
      <SectionShell step="tags" icon={null} title="Tag them" onHover={onHover}>
        <p>chips</p>
      </SectionShell>,
    );
    const section = await screen.findByRole('region', { name: 'Tag them' });
    fireEvent.pointerEnter(section);
    expect(onHover).toHaveBeenCalledWith('tags');
  });

  it('draws its badge after the title', async () => {
    renderWithProviders(
      <SectionShell
        step="collect"
        icon={null}
        title="Ask for their email"
        badge={<span data-testid="badge">Creator</span>}
      />,
    );
    const heading = await screen.findByRole('heading', { name: 'Ask for their email' });
    expect(heading.nextElementSibling).toBe(screen.getByTestId('badge'));
  });
});
