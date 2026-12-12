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
});
