import { describe, expect, it } from 'vitest';

import { notReadyReason } from './not-ready-reason.ts';

describe('notReadyReason', () => {
  it('reads a missing keyword as the prototype does, without a doubled full stop', () => {
    expect(
      notReadyReason(
        [{ field: 'keywords', message: 'Add at least one trigger word.' }],
        'Add at least one keyword',
      ),
    ).toBe('Add at least one keyword');
  });

  it('joins other problems into one sentence, each without its own full stop', () => {
    expect(
      notReadyReason(
        [
          { field: 'messages', message: 'Write a DM message.' },
          { field: 'targetMediaId', message: 'Pick a post. ' },
        ],
        'Add at least one keyword',
      ),
    ).toBe('Write a DM message. Pick a post');
  });
});
