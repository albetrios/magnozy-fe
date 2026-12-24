import { API_BASE_PATH } from '@/core/config/constants.ts';
import { apiClient } from '@/core/http/fetch-client.ts';
import i18n from '@/lib/i18n/i18n.ts';
import { fetchAllPages } from '@/shared/api/fetch-all-pages.ts';
import { AppError } from '@/shared/errors/AppError.ts';

import { AUDIENCE_KEYS, AUDIENCE_NS } from '../audience.constants.ts';
import {
  type AutomationName,
  listAutomationNames,
  listContactProperties,
} from './audience-api.ts';
import {
  type ContactProperty,
  segmentSchema,
  type SegmentWire,
} from './audience-contracts.ts';
import {
  type AudienceRule,
  type Condition,
  conditionOf,
  type PropertyOperator,
  upsertRule,
  usernameCondition,
  WHEN_PRESETS,
} from './audience-filters.ts';

const APP_API = `${API_BASE_PATH}/app`;

/** A saved audience filter (audience.md › Segment dropdown). */
export interface AudienceSegment {
  id: string;
  name: string;
  rules: AudienceRule[];
}

/**
 * magnozy-be's longest lookback: a `first_seen_within_days` window, an
 * `automation` condition's `days`.
 */
const LOOKBACK_MAX_DAYS = 365;

/**
 * One rule as a segment condition (`/app/segments` stores condition trees,
 * `serializeSegment`). The rules the contacts list reads as flat filters take
 * their condition twins here; `null` for an incomplete rule.
 */
function segmentCondition(rule: AudienceRule): Condition | null {
  switch (rule.kind) {
    case 'email':
      return { field: 'has_email', value: rule.value === 'has' };
    case 'phone':
      return { field: 'has_phone', value: rule.value === 'has' };
    case 'followsYou':
      return { field: 'follows_account', value: rule.value === 'yes' };
    case 'youFollow':
      return { field: 'followed_by_account', value: rule.value === 'yes' };
    case 'inFlow':
      return { field: 'in_automation', value: rule.value === 'yes' };
    case 'followers':
      return rule.compare === 'more'
        ? { field: 'followers', min: rule.value + 1 }
        : { field: 'followers', max: Math.max(0, rule.value - 1) };
    case 'tags':
      return rule.values.length > 0
        ? { field: 'tags', match: rule.match, values: [...rule.values] }
        : null;
    case 'sourceAutomation':
      return rule.automationId
        ? { field: 'came_in', via: 'first_automation', value: rule.automationId }
        : conditionOf(rule);
    case 'username':
      return usernameCondition(rule);
    default:
      return conditionOf(rule);
  }
}

/** The rules as a segment's condition tree, or `null` when none of them has a condition. */
function conditionsOf(rules: readonly AudienceRule[]) {
  const items = rules.flatMap((rule) => {
    const condition = segmentCondition(rule);
    return condition ? [condition] : [];
  });
  return items.length > 0 ? { op: 'and' as const, items } : null;
}

/** What a reverse mapping needs to name what a condition only ids. */
interface RuleContext {
  automations: readonly AutomationName[];
  properties: readonly ContactProperty[];
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** An engagement rule of `kind` over `days`, at the editor's defaults otherwise. */
function engagementRule(
  kind: 'engAny' | 'engMessage' | 'engComment' | 'engClick' | 'engForm' | 'engAuto',
  days: number,
  extra: { automationId?: string; automationName?: string; post?: string } = {},
): AudienceRule {
  const custom = !(WHEN_PRESETS as readonly number[]).includes(days);
  return {
    kind,
    days,
    ...(custom ? { custom: true } : {}),
    automationId: '',
    post: '',
    ...extra,
  };
}

const PROPERTY_OPERATORS: Partial<Record<string, PropertyOperator>> = {
  contains: 'contains',
  is: 'is',
  greater_than: 'more',
  less_than: 'less',
  equals: 'equals',
  after: 'after',
  before: 'before',
  is_set: 'set',
  is_not_set: 'empty',
  is_any_of: 'is',
};

/** A `property` condition as a rule, or `null` when the rules cannot say it. */
function propertyRule(
  condition: Record<string, unknown>,
  context: RuleContext,
): AudienceRule | null {
  const property = context.properties.find((one) => one.id === condition.property_id);
  const operator = PROPERTY_OPERATORS[String(condition.operator)];
  if (!property || !operator) return null;
  const base = {
    kind: `prop-${property.id}` as const,
    propertyId: property.id,
    label: property.label,
    type: property.type,
    operator,
  };
  if (operator === 'set' || operator === 'empty') return { ...base, value: '' };
  if (property.type === 'yes_no') {
    return typeof condition.value === 'boolean'
      ? { ...base, value: condition.value ? 'yes' : 'no' }
      : null;
  }
  if (property.type === 'one_of') {
    const values = condition.values;
    return condition.operator === 'is_any_of' &&
      Array.isArray(values) &&
      values.length === 1 &&
      typeof values[0] === 'string'
      ? { ...base, value: values[0] }
      : null;
  }
  const value = condition.value;
  return typeof value === 'string' || typeof value === 'number'
    ? { ...base, value: String(value) }
    : null;
}

/** An automation's name, when the account still has it. */
function automationName(context: RuleContext, id: string): string | undefined {
  return context.automations.find((automation) => automation.id === id)?.name;
}

/** `days` when it is a whole number of days, else `null`. */
const daysOf = (value: unknown): number | null =>
  typeof value === 'number' && Number.isInteger(value) && value > 0 ? value : null;

/**
 * The old "Gave email or phone" group (has an email or a phone), saved before the
 * `gave_details` state (C1): read back as that rule over every stored run (365
 * days); saving it again sends `gave_details`, what the chip always said.
 */
function isFormGroup(condition: Record<string, unknown>): boolean {
  const items = condition.items;
  if (condition.op !== 'or' || !Array.isArray(items) || items.length !== 2) return false;
  const fields = items.map((item) =>
    isRecord(item) && item.value === true ? item.field : null,
  );
  return fields.includes('has_email') && fields.includes('has_phone');
}

/** A rule-of-yes/no from a `{ field, value: boolean }` condition. */
function flagRule(field: string, value: boolean): AudienceRule | null {
  switch (field) {
    case 'has_email':
      return { kind: 'email', value: value ? 'has' : 'none' };
    case 'has_phone':
      return { kind: 'phone', value: value ? 'has' : 'none' };
    case 'follows_account':
      return { kind: 'followsYou', value: value ? 'yes' : 'no' };
    case 'followed_by_account':
      return { kind: 'youFollow', value: value ? 'yes' : 'no' };
    case 'in_automation':
      return { kind: 'inFlow', value: value ? 'yes' : 'no' };
    default:
      return null;
  }
}

/** A `followers` condition with one bound as a rule. */
function followersRule(condition: Record<string, unknown>): AudienceRule | null {
  const { min, max } = condition;
  if (typeof min === 'number' && max === undefined) {
    return { kind: 'followers', compare: 'more', value: Math.max(0, min - 1) };
  }
  if (typeof max === 'number' && min === undefined) {
    return { kind: 'followers', compare: 'less', value: max + 1 };
  }
  return null;
}

/**
 * An `active` condition with one window as a rule. `last_message_within_days` is any event,
 * a comment too, so it reads as "Any engagement" — also in a segment saved as "Sent a message"
 * before the two had windows of their own (Round 5 bug 10): it says whom the segment holds.
 */
function activeRule(condition: Record<string, unknown>): AudienceRule | null {
  const windows = Object.keys(condition).filter((key) => key !== 'field');
  const [window] = windows;
  if (window === undefined || windows.length > 1) return null;
  const days = daysOf(condition[window]);
  if (days === null) return null;
  switch (window) {
    case 'first_seen_within_days':
      return { kind: 'firstSeen', days };
    case 'last_message_within_days':
      return engagementRule('engAny', days);
    case 'last_direct_message_within_days':
      return engagementRule('engMessage', days);
    default:
      return null;
  }
}

/** A `clicked_link` condition (clicked, any or one automation) as a rule. */
function clickedRule(
  condition: Record<string, unknown>,
  context: RuleContext,
): AudienceRule | null {
  if (condition.state !== 'clicked' || condition.broadcast_id !== undefined) return null;
  const days = daysOf(condition.within_days) ?? 90;
  const id = typeof condition.automation_id === 'string' ? condition.automation_id : '';
  return engagementRule('engClick', days, {
    automationId: id,
    ...(id ? { automationName: automationName(context, id) } : {}),
  });
}

/** A `commented` condition (a post or any, over days) as a rule. */
function commentedRule(condition: Record<string, unknown>): AudienceRule | null {
  if (condition.keyword !== undefined || condition.at_least !== undefined) return null;
  const days = daysOf(condition.days);
  if (days === null || typeof condition.post !== 'string') return null;
  return engagementRule('engComment', days, {
    post: condition.post === 'any' ? '' : condition.post,
  });
}

/** The `automation` condition's states the rules can say (C1), and the rule each one is. */
const AUTOMATION_STATE_RULES: Partial<Record<string, 'engAuto' | 'engForm'>> = {
  ran: 'engAuto',
  gave_details: 'engForm',
};

/**
 * An `automation` condition (`ran` or `gave_details`, over `days`, one automation
 * or any) as a rule. One saved without `days` (before C1) meant every stored run:
 * it reads back as 365 days.
 */
function automationRule(
  condition: Record<string, unknown>,
  context: RuleContext,
): AudienceRule | null {
  const kind = AUTOMATION_STATE_RULES[String(condition.state)];
  if (!kind) return null;
  const days = condition.days === undefined ? LOOKBACK_MAX_DAYS : daysOf(condition.days);
  if (days === null) return null;
  // No `automation_id` is "any automation".
  if (condition.automation_id === undefined) return engagementRule(kind, days);
  if (typeof condition.automation_id !== 'string') return null;
  const id = condition.automation_id;
  return engagementRule(kind, days, {
    automationId: id,
    automationName: automationName(context, id),
  });
}

/** A `username` condition (`contains` or `is`) as a rule. */
function usernameRule(condition: Record<string, unknown>): AudienceRule | null {
  const { match, value } = condition;
  if ((match !== 'contains' && match !== 'is') || typeof value !== 'string') return null;
  return { kind: 'username', match: match === 'is' ? 'exact' : 'contains', value };
}

/** Named-field conditions as rules (`tags`, `came_in`, `automation`). */
function namedRule(
  condition: Record<string, unknown>,
  context: RuleContext,
): AudienceRule | null {
  const { field } = condition;
  if (field === 'tags') {
    const match = condition.match;
    const values = condition.values;
    return (match === 'any' || match === 'all' || match === 'none') &&
      Array.isArray(values) &&
      values.every((value) => typeof value === 'string')
      ? { kind: 'tags', match, values }
      : null;
  }
  if (field === 'came_in') {
    if (condition.via !== 'first_automation') return null;
    // No `value` is "any automation".
    if (condition.value === undefined)
      return { kind: 'sourceAutomation', automationId: '' };
    if (typeof condition.value !== 'string') return null;
    const name = automationName(context, condition.value);
    return {
      kind: 'sourceAutomation',
      automationId: condition.value,
      ...(name ? { automationName: name } : {}),
    };
  }
  if (field === 'automation') return automationRule(condition, context);
  if (field === 'username') return usernameRule(condition);
  return null;
}

/** One condition (or the form group) as a rule, or `null` when the rules cannot say it. */
function ruleOf(
  condition: Record<string, unknown>,
  context: RuleContext,
): AudienceRule | null {
  if (isFormGroup(condition)) return engagementRule('engForm', LOOKBACK_MAX_DAYS);
  const { field } = condition;
  if (typeof field !== 'string') return null;
  if (typeof condition.value === 'boolean' && Object.keys(condition).length === 2) {
    const rule = flagRule(field, condition.value);
    if (rule) return rule;
  }
  switch (field) {
    case 'followers':
      return followersRule(condition);
    case 'active':
      return activeRule(condition);
    case 'clicked_link':
      return clickedRule(condition, context);
    case 'commented':
      return commentedRule(condition);
    case 'property':
      return propertyRule(condition, context);
    default:
      return namedRule(condition, context);
  }
}

/**
 * A segment's tree as the audience's rules, or `null` when the rules cannot
 * say all of it (an `or` at the top, two of one kind, a condition the filter
 * has no rule for — a segment made for broadcasts).
 */
function rulesOf(segment: SegmentWire, context: RuleContext): AudienceRule[] | null {
  const { op, items } = segment.conditions;
  if (op !== 'and' && items.length > 1) return null;
  let rules: AudienceRule[] = [];
  for (const item of items) {
    const rule = ruleOf(item, context);
    if (!rule || rules.some((one) => one.kind === rule.kind)) return null;
    rules = upsertRule(rules, rule);
  }
  return rules;
}

/** Which names the segments' conditions need: automations, custom properties. */
function contextNeeds(segments: readonly SegmentWire[]) {
  const text = JSON.stringify(segments.map((segment) => segment.conditions));
  return {
    automations: /"(automation_id|via)"/.test(text),
    properties: text.includes('"property_id"'),
  };
}

/** Every saved segment of the account, as sent (`GET /app/segments`, every page). */
function listSegmentWires(accountId: string): Promise<SegmentWire[]> {
  const params = new URLSearchParams({ channel_account_id: accountId });
  return fetchAllPages(
    `${APP_API}/segments?${params.toString()}`,
    segmentSchema,
    'segments',
  );
}

/**
 * The account's segments the filter can open (`GET /app/segments`, every
 * page), as rules. A segment whose conditions the filter has no rules for (one
 * made in the broadcast editor) is left out here; broadcasts still list it.
 */
export async function listAudienceSegments(
  accountId: string,
): Promise<AudienceSegment[]> {
  const wire = await listSegmentWires(accountId);
  const needs = contextNeeds(wire);
  const [automations, properties] = await Promise.all([
    needs.automations ? listAutomationNames(accountId) : [],
    needs.properties ? listContactProperties(accountId) : [],
  ]);
  return wire.flatMap((segment) => {
    const rules = rulesOf(segment, { automations, properties });
    return rules ? [{ id: segment.id, name: segment.name, rules }] : [];
  });
}

/** One saved segment and the tag names its rules hold. */
export interface SegmentTags {
  name: string;
  tags: string[];
}

/** Every tag name a condition tree holds, at any level. */
function tagsIn(items: readonly Record<string, unknown>[]): string[] {
  return items.flatMap((item) => {
    if (Array.isArray(item.items)) return tagsIn(item.items.filter(isRecord));
    return item.field === 'tags' && Array.isArray(item.values)
      ? item.values.filter((value) => typeof value === 'string')
      : [];
  });
}

/**
 * The account's saved segments that name a tag — every one, those made in the
 * broadcast editor too — so Manage tags can say which a tag change reaches.
 */
export async function listSegmentTags(accountId: string): Promise<SegmentTags[]> {
  const wire = await listSegmentWires(accountId);
  return wire
    .map((segment) => ({ name: segment.name, tags: tagsIn(segment.conditions.items) }))
    .filter((segment) => segment.tags.length > 0);
}

/** A tag name as magnozy-be compares it with a segment's: one Unicode form, trimmed. */
const comparedTag = (name: string): string => name.normalize('NFC').trim();

/** Pure: the names of the segments whose rules name one of `tags`. */
export function segmentsNamingTag(
  segments: readonly SegmentTags[],
  ...tags: readonly string[]
): string[] {
  const compared = new Set(tags.map(comparedTag));
  return segments
    .filter((segment) => segment.tags.some((name) => compared.has(comparedTag(name))))
    .map((segment) => segment.name);
}

/**
 * Saves the rules as a segment (`POST /app/segments`). Incomplete rules (no tags,
 * an empty value) are not kept; a filter of only those cannot be saved.
 */
export async function saveAudienceSegment(
  accountId: string,
  name: string,
  rules: readonly AudienceRule[],
  idempotencyKey: string,
): Promise<AudienceSegment> {
  const conditions = conditionsOf(rules);
  if (!conditions) {
    throw new AppError(
      i18n.t(AUDIENCE_KEYS.segments.unsupported, { ns: AUDIENCE_NS }),
      400,
      'audience_segment_unsupported',
    );
  }
  const res = await apiClient.post<unknown>(
    `${APP_API}/segments`,
    { channel_account_id: accountId, name, conditions },
    { idempotencyKey },
  );
  const saved = segmentSchema.parse(res.data);
  return { id: saved.id, name: saved.name, rules: [...rules] };
}

/** Renames one (`PATCH /app/segments/{segment_id}`). */
export async function renameAudienceSegment(id: string, name: string): Promise<void> {
  await apiClient.patch(`${APP_API}/segments/${encodeURIComponent(id)}`, { name });
}

/** Deletes one (`DELETE /app/segments/{segment_id}`); its people stay. */
export async function deleteAudienceSegment(id: string): Promise<void> {
  await apiClient.delete(`${APP_API}/segments/${encodeURIComponent(id)}`);
}

/** A rule's identity for comparing filters: its condition, else the rule itself. */
function ruleKey(rule: AudienceRule): string {
  const condition = segmentCondition(rule);
  return condition ? `c:${JSON.stringify(condition)}` : `r:${JSON.stringify(rule)}`;
}

/** Pure: two rule sets mean the same filter (order and display-only fields aside). */
export function sameRules(
  left: readonly AudienceRule[],
  right: readonly AudienceRule[],
): boolean {
  if (left.length !== right.length) return false;
  const key = (rules: readonly AudienceRule[]) =>
    rules
      .map(ruleKey)
      .sort((first, second) => first.localeCompare(second))
      .join('|');
  return key(left) === key(right);
}
