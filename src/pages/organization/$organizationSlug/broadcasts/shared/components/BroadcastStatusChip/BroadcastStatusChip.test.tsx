import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { BroadcastStatusChip } from './BroadcastStatusChip.tsx';

describe('BroadcastStatusChip', () => {
  it('paints done mint (Sent, D35)', () => {
    const { container } = render(<BroadcastStatusChip status="done" />);
    const chip = container.querySelector('[data-status="done"]');
    expect(chip).toHaveAttribute('data-tone', 'mint');
  });

  it('paints waiting_for_chats sky', () => {
    const { container } = render(<BroadcastStatusChip status="waiting_for_chats" />);
    expect(container.querySelector('[data-status]')).toHaveAttribute('data-tone', 'sky');
  });

  it('reads "On hold" over the real status while Instagram stopped it (bug 26)', () => {
    const { container } = render(<BroadcastStatusChip status="sending" onHold />);
    const chip = container.querySelector('[data-status="sending"]');
    expect(chip).toHaveTextContent('On hold');
    expect(chip).not.toHaveTextContent('Sending');
  });
});
