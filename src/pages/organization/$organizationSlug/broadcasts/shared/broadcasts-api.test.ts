import { describe, expect, it } from 'vitest';

import { broadcastFixture } from './broadcasts.fixtures.ts';
import { listBroadcastRecipients } from './broadcasts-api.ts';

describe('listBroadcastRecipients (fixture until the recipients route)', () => {
  it('gives only the recipients who replied a conversation to open', async () => {
    const broadcast = broadcastFixture({
      id: 'bc_1',
      numbers: { matched: 4, sent: 3, skipped: 1, failed: 0, replies: 2, taps: 0 },
    });

    const rows = await listBroadcastRecipients(broadcast);

    expect(rows.map((row) => row.replied)).toEqual([true, true, false, false]);
    expect(rows.map((row) => row.conversation_id)).toEqual([
      'bc_1-conversation-0',
      'bc_1-conversation-1',
      null,
      null,
    ]);
  });
});
