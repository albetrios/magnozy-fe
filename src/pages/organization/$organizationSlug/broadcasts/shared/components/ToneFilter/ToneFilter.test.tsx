import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ToneCheck, ToneCount, ToneDot } from './ToneFilter.tsx';

describe('ToneFilter pieces', () => {
  it('draws the count in its tone and the check only when on', () => {
    const { container } = render(
      <>
        <ToneDot tone="mint" />
        <ToneCount tone="butter" value="4" />
        <ToneCheck on={false} />
      </>,
    );
    expect(screen.getByText('4')).toHaveClass('bg-tone-butter');
    expect(container.querySelector('.bg-tone-mint-dot')).not.toBeNull();
    expect(container.querySelector('svg')).toHaveClass('opacity-0');
  });
});
