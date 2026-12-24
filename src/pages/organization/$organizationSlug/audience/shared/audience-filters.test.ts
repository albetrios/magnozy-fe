import { describe, expect, it } from 'vitest';

import {
  type AudienceRule,
  contactFilterQuery,
  contactListQuery,
  newRule,
  upsertRule,
} from './audience-filters.ts';

describe('audience filters', () => {
  it('maps rules to the list’s flat filters', () => {
    const query = contactFilterQuery({ q: 'an', tag: '' }, [
      { kind: 'email', value: 'has' },
      { kind: 'followsYou', value: 'no' },
      { kind: 'followers', compare: 'more', value: 1000 },
      { kind: 'firstSeen', days: 7 },
    ]);
    expect(query).toEqual({
      has_email: 'true',
      is_following_account: 'false',
      followers_min: '1001',
      conditions: JSON.stringify({
        op: 'and',
        items: [{ field: 'active', first_seen_within_days: 7 }],
      }),
    });
  });

  it('asks "First interaction · today" as a day window, never a browser time (bug 8)', () => {
    const query = contactFilterQuery({ q: '', tag: '' }, [
      { kind: 'firstSeen', days: 1 },
    ]);
    expect(query).toEqual({
      conditions: JSON.stringify({
        op: 'and',
        items: [{ field: 'active', first_seen_within_days: 1 }],
      }),
    });
  });

  it('sends a search of three letters or more', () => {
    expect(contactFilterQuery({ q: ' ana ', tag: '' }, [])).toEqual({ q: 'ana' });
  });

  it('joins the URL tag to a tags rule', () => {
    const rules = [{ kind: 'tags' as const, match: 'all' as const, values: ['new'] }];
    expect(contactFilterQuery({ q: '', tag: 'vip' }, rules)).toEqual({
      tags: 'new,vip',
      tags_match: 'all',
    });
    expect(contactFilterQuery({ q: '', tag: 'vip' }, [])).toEqual({
      tags: 'vip',
      tags_match: 'any',
    });
  });

  it('adds the sort', () => {
    expect(contactListQuery({ q: '', tag: '', sort: 'username' }, [])).toEqual({
      sort: 'username',
      order: 'asc',
    });
  });

  it('filters a username that holds the value, without its @', () => {
    expect(
      contactFilterQuery({ q: 'ana', tag: '' }, [
        { kind: 'username', match: 'contains', value: ' @no ' },
      ]),
    ).toEqual({ q: 'ana', username: 'no' });
    expect(
      contactFilterQuery({ q: '', tag: '' }, [
        { kind: 'username', match: 'contains', value: '@' },
      ]),
    ).toEqual({});
  });

  it('searches an @handle once 3 characters follow its leading @ signs and spaces (#57, C2)', () => {
    const searchOf = (q: string) => contactFilterQuery({ q, tag: '' }, []).q;
    expect(searchOf('@handle')).toBe('@handle');
    expect(searchOf('  @abc ')).toBe('@abc');
    expect(searchOf('abc')).toBe('abc');
    expect(searchOf('@ab')).toBeUndefined();
    expect(searchOf('ab')).toBeUndefined();
    expect(searchOf('@')).toBeUndefined();
    expect(searchOf('@ abc')).toBe('@ abc');
    expect(searchOf('@  a')).toBeUndefined();
    expect(searchOf('@ ab')).toBeUndefined();
    expect(searchOf('@@ a')).toBeUndefined();
    expect(searchOf('@ @')).toBeUndefined();
  });

  it('sends an exact username as a condition', () => {
    const query = contactFilterQuery({ q: '', tag: '' }, [
      { kind: 'username', match: 'exact', value: '@Nora.Prints' },
    ]);
    expect(query).toEqual({
      conditions: JSON.stringify({
        op: 'and',
        items: [{ field: 'username', match: 'is', value: 'Nora.Prints' }],
      }),
    });
  });

  it('reads "any automation" as an automation condition without an id', () => {
    const any = contactFilterQuery({ q: '', tag: '' }, [newRule('engAuto')]);
    expect(any).toEqual({
      conditions: JSON.stringify({
        op: 'and',
        items: [{ field: 'automation', state: 'ran', days: 7 }],
      }),
    });
    const one = contactFilterQuery({ q: '', tag: '' }, [
      { kind: 'engAuto', days: 7, automationId: 'aut_1' },
    ]);
    expect(JSON.parse(one.conditions ?? '{}')).toEqual({
      op: 'and',
      items: [{ field: 'automation', state: 'ran', days: 7, automation_id: 'aut_1' }],
    });
  });

  it('sends the engagement automation rules with their When and Automation (#52, C1)', () => {
    const itemsOf = (rule: AudienceRule) =>
      (
        JSON.parse(contactFilterQuery({ q: '', tag: '' }, [rule]).conditions ?? '{}') as {
          items: unknown[];
        }
      ).items;
    expect(itemsOf({ kind: 'engAuto', days: 30 })).toEqual([
      { field: 'automation', state: 'ran', days: 30 },
    ]);
    // "Gave email or phone" is an email or phone given through an automation, not "has one".
    expect(itemsOf({ kind: 'engForm', days: 7, automationId: 'aut_1' })).toEqual([
      { field: 'automation', state: 'gave_details', days: 7, automation_id: 'aut_1' },
    ]);
    expect(itemsOf(newRule('engForm'))).toEqual([
      { field: 'automation', state: 'gave_details', days: 7 },
    ]);
    // A custom window stays within magnozy-be's 1–365 days.
    expect(itemsOf({ kind: 'engForm', days: 900, custom: true })).toEqual([
      { field: 'automation', state: 'gave_details', days: 365 },
    ]);
    expect(itemsOf({ kind: 'engAuto', days: 0, custom: true })).toEqual([
      { field: 'automation', state: 'ran', days: 1 },
    ]);
  });

  it('replaces a rule of the same kind', () => {
    const rules = upsertRule([newRule('email')], { kind: 'email', value: 'none' });
    expect(rules).toEqual([{ kind: 'email', value: 'none' }]);
    expect(upsertRule(rules, newRule('phone'))).toHaveLength(2);
  });

  it('asks for the last direct message apart from any engagement (Round 5 bug 10)', () => {
    const itemsOf = (kind: 'engAny' | 'engMessage') =>
      (
        JSON.parse(
          contactFilterQuery({ q: '', tag: '' }, [newRule(kind)]).conditions ?? '{}',
        ) as { items: unknown[] }
      ).items;
    expect(itemsOf('engMessage')).toEqual([
      { field: 'active', last_direct_message_within_days: 7 },
    ]);
    expect(itemsOf('engAny')).toEqual([{ field: 'active', last_message_within_days: 7 }]);
  });

  it('keeps only people from an automation for "Any automation" (Round 5 bug 12)', () => {
    const any = contactFilterQuery({ q: '', tag: '' }, [newRule('sourceAutomation')]);
    expect(any.first_automation_id).toBeUndefined();
    expect(JSON.parse(any.conditions ?? '{}')).toEqual({
      op: 'and',
      items: [{ field: 'came_in', via: 'first_automation' }],
    });
    expect(
      contactFilterQuery({ q: '', tag: '' }, [
        { kind: 'sourceAutomation', automationId: 'aut_1' },
      ]),
    ).toEqual({ first_automation_id: 'aut_1' });
  });
});
