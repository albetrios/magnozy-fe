import { describe, expect, it } from 'vitest';

import {
  contactFilterQuery,
  contactListQuery,
  newRule,
  upsertRule,
} from './audience-filters.ts';

const NOW = Date.parse('2026-12-12T00:00:00Z');

describe('audience filters', () => {
  it('maps rules to the list’s flat filters', () => {
    const query = contactFilterQuery(
      { q: 'an', tag: '' },
      [
        { kind: 'email', value: 'has' },
        { kind: 'followsYou', value: 'no' },
        { kind: 'followers', compare: 'more', value: 1000 },
        { kind: 'firstSeen', days: 7 },
      ],
      NOW,
    );
    expect(query).toEqual({
      has_email: 'true',
      is_following_account: 'false',
      followers_min: '1001',
      first_seen_from: '2026-12-05T00:00:00.000Z',
    });
  });

  it('sends a search of three letters or more', () => {
    expect(contactFilterQuery({ q: ' ana ', tag: '' }, [], NOW)).toEqual({ q: 'ana' });
  });

  it('joins the URL tag to a tags rule', () => {
    const rules = [{ kind: 'tags' as const, match: 'all' as const, values: ['new'] }];
    expect(contactFilterQuery({ q: '', tag: 'vip' }, rules, NOW)).toEqual({
      tags: 'new,vip',
      tags_match: 'all',
    });
    expect(contactFilterQuery({ q: '', tag: 'vip' }, [], NOW)).toEqual({
      tags: 'vip',
      tags_match: 'any',
    });
  });

  it('adds the sort', () => {
    expect(contactListQuery({ q: '', tag: '', sort: 'username' }, [], NOW)).toEqual({
      sort: 'username',
      order: 'asc',
    });
  });

  it('filters a username that holds the value, without its @', () => {
    expect(
      contactFilterQuery(
        { q: 'ana', tag: '' },
        [{ kind: 'username', match: 'contains', value: ' @no ' }],
        NOW,
      ),
    ).toEqual({ q: 'ana', username: 'no' });
    expect(
      contactFilterQuery(
        { q: '', tag: '' },
        [{ kind: 'username', match: 'contains', value: '@' }],
        NOW,
      ),
    ).toEqual({});
  });

  it('sends an exact username as a condition', () => {
    const query = contactFilterQuery(
      { q: '', tag: '' },
      [{ kind: 'username', match: 'exact', value: '@Nora.Prints' }],
      NOW,
    );
    expect(query).toEqual({
      conditions: JSON.stringify({
        op: 'and',
        items: [{ field: 'username', match: 'is', value: 'Nora.Prints' }],
      }),
    });
  });

  it('reads "any automation" as an automation condition without an id', () => {
    const any = contactFilterQuery({ q: '', tag: '' }, [newRule('engAuto')], NOW);
    expect(any).toEqual({
      conditions: JSON.stringify({
        op: 'and',
        items: [{ field: 'automation', state: 'ran' }],
      }),
    });
    const one = contactFilterQuery(
      { q: '', tag: '' },
      [{ kind: 'engAuto', days: 7, automationId: 'aut_1' }],
      NOW,
    );
    expect(JSON.parse(one.conditions ?? '{}')).toEqual({
      op: 'and',
      items: [{ field: 'automation', state: 'ran', automation_id: 'aut_1' }],
    });
  });

  it('replaces a rule of the same kind', () => {
    const rules = upsertRule([newRule('email')], { kind: 'email', value: 'none' });
    expect(rules).toEqual([{ kind: 'email', value: 'none' }]);
    expect(upsertRule(rules, newRule('phone'))).toHaveLength(2);
  });
});
