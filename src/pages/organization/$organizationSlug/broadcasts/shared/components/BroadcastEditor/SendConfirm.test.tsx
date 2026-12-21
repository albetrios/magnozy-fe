import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { blankValues } from '../../broadcast-editor-model.ts';
import type { AudienceCount } from '../../broadcasts-contracts.ts';
import { SendConfirm } from './SendConfirm.tsx';

const count: AudienceCount = {
  matched: 4,
  can_receive_now: 1,
  skipped_in_automation: 0,
  is_counting: false,
};

function renderConfirm(audience: AudienceCount) {
  render(
    <SendConfirm
      open
      onOpenChange={vi.fn()}
      values={{ ...blankValues(), name: 'Spring' }}
      count={audience}
      onConfirm={vi.fn(async () => undefined)}
    />,
  );
  return screen.getByTestId('broadcast-editor-send-dialog');
}

describe('SendConfirm', () => {
  it('says the people outside the 24-hour window will not get it, and how to reach them', () => {
    const dialog = renderConfirm(count);
    expect(dialog).toHaveTextContent(
      "1 person gets it now. 3 people are outside the 24-hour window and won't get it. To reach them, pick “When their chat opens”.",
    );
  });

  it('names the one person outside the window in the singular', () => {
    const dialog = renderConfirm({ ...count, can_receive_now: 3 });
    expect(dialog).toHaveTextContent(
      "1 person is outside the 24-hour window and won't get it. To reach them, pick “When their chat opens”.",
    );
  });
});
