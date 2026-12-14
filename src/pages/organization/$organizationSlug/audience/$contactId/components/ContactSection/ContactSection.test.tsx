import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ContactSection } from './ContactSection.tsx';

describe('ContactSection', () => {
  it('names the section by its heading', () => {
    render(
      <ContactSection title="Tags">
        <p>vip</p>
      </ContactSection>,
    );
    expect(screen.getByRole('region', { name: 'Tags' })).toHaveTextContent('vip');
  });
});
