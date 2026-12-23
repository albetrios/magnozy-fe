import { beforeEach, describe, expect, it, vi } from 'vitest';

const warning = vi.hoisted(() => vi.fn());
vi.mock('@/shared/notify/index.ts', () => ({ notify: { warning } }));

import { automationWarningsOf, notifyWarnings } from './automation-warnings.ts';

const SHARED = '"offer" is also used by "Sale C". "Sale D" answers it.';
const LINK = 'The link name "sale" is taken by "Sale C", so this one is now "sale-copy".';

describe('automationWarningsOf (AU-T1)', () => {
  it('reads every warning magnozy-be sends, whatever its reason', () => {
    expect(
      automationWarningsOf({
        request_id: 'req_1',
        warnings: [
          { reason: 'keyword_shared', field: 'keywords', detail: SHARED },
          { reason: 'a_later_reason', field: 'x', detail: LINK },
        ],
      }),
    ).toEqual([SHARED, LINK]);
  });

  it('reads none from an answer without them, or in a shape it does not know', () => {
    expect(automationWarningsOf(undefined)).toEqual([]);
    expect(automationWarningsOf({ request_id: 'req_1' })).toEqual([]);
    expect(automationWarningsOf({ warnings: [] })).toEqual([]);
    expect(automationWarningsOf({ warnings: 'soon' })).toEqual([]);
    expect(automationWarningsOf({ warnings: [{ reason: 'x' }] })).toEqual([]);
  });
});

describe('notifyWarnings (AU-T1)', () => {
  beforeEach(() => warning.mockReset());

  it('shows every warning in one toast, a line each — a stack would hide all but the last', () => {
    notifyWarnings([SHARED, LINK]);
    expect(warning).toHaveBeenCalledExactlyOnceWith(
      `${SHARED}\n${LINK}`,
      expect.objectContaining({ id: 'automation-warnings' }),
    );
  });

  it('shows nothing for none', () => {
    notifyWarnings([]);
    expect(warning).not.toHaveBeenCalled();
  });
});
