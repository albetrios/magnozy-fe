import type { AudienceSort } from '../audience.search.ts';

/**
 * The audience's filter rules (audience.md "Filter rule") and how each maps to
 * `GET /app/contacts`'s flat filters. Rules live in the page's `useState`;
 * `q`, `tag` and `sort` live in the URL (`audience.search.ts`).
 */

/** Yes / no for a relationship rule. */
type YesNo = 'yes' | 'no';

/** The engagement rules (audience.md › Filter rule: Engagement). */
export const ENGAGEMENT_KINDS = [
  'engAny',
  'engMessage',
  'engComment',
  'engClick',
  'firstSeen',
  'engForm',
  'engAuto',
] as const;

/** One engagement rule kind. */
export type EngagementKind = (typeof ENGAGEMENT_KINDS)[number];

/** The engagement rules that pick an automation ("Any automation" by default). */
export const AUTOMATION_ENGAGEMENTS: readonly EngagementKind[] = [
  'engClick',
  'engForm',
  'engAuto',
];

/** The "When" chips' day counts — Today, 7, 30 and 90 days; anything else is Custom. */
export const WHEN_PRESETS = [1, 7, 30, 90] as const;

/** A custom property's type, as a rule carries it. */
type PropertyRuleType = 'text' | 'number' | 'yes_no' | 'date' | 'one_of';

/** How a property rule compares (per type: audience.md › Custom properties). */
export type PropertyOperator =
  'contains' | 'is' | 'more' | 'less' | 'equals' | 'after' | 'before' | 'set' | 'empty';

/** A property rule's kind: `prop-` and the property's id. */
export type PropertyKind = `prop-${string}`;

/** One rule the filter popover can hold. */
export type AudienceRule =
  | { kind: 'email'; value: 'has' | 'none' }
  | { kind: 'phone'; value: 'has' | 'none' }
  | { kind: 'followsYou'; value: YesNo }
  | { kind: 'youFollow'; value: YesNo }
  | { kind: 'inFlow'; value: YesNo }
  | { kind: 'followers'; compare: 'more' | 'less'; value: number }
  | { kind: 'tags'; match: 'any' | 'all' | 'none'; values: string[] }
  | { kind: 'username'; match: 'contains' | 'exact'; value: string }
  | { kind: 'sourceAutomation'; automationId: string; automationName?: string }
  | {
      kind: EngagementKind;
      days: number;
      /** The "Custom" chip is on (a days field instead of a preset). */
      custom?: boolean;
      /** The automation picked, `''` for any. */
      automationId?: string;
      automationName?: string;
      /** The post or reel picked, `''` for any. */
      post?: string;
      /** The picked post's label (its caption's start) for the chip. */
      postName?: string;
    }
  | {
      kind: PropertyKind;
      propertyId: string;
      label: string;
      type: PropertyRuleType;
      operator: PropertyOperator;
      value: string;
    };

/** The contact-property rules, in the popover's order. */
export const CONTACT_RULE_KINDS = [
  'username',
  'email',
  'phone',
  'followers',
  'followsYou',
  'youFollow',
  'inFlow',
  'sourceAutomation',
  'tags',
] as const;

/** One fixed rule kind (a custom property's is {@link PropertyKind}). */
/** Every fixed rule kind (engagement, then contact properties). */
export type FixedRuleKind =
  (typeof ENGAGEMENT_KINDS)[number] | (typeof CONTACT_RULE_KINDS)[number];

/** One rule kind. */
export type RuleKind = FixedRuleKind | PropertyKind;

/** Whether a kind is a custom property's. */
export function isPropertyKind(kind: RuleKind): kind is PropertyKind {
  return kind.startsWith('prop-');
}

/** Whether a rule is an engagement rule. */
export function isEngagementRule(
  rule: AudienceRule,
): rule is Extract<AudienceRule, { kind: EngagementKind }> {
  return (ENGAGEMENT_KINDS as readonly string[]).includes(rule.kind);
}

/** Whether a rule is a custom property's. */
export function isPropertyRule(
  rule: AudienceRule,
): rule is Extract<AudienceRule, { kind: PropertyKind }> {
  return isPropertyKind(rule.kind);
}

/** The design's defaults: 1,000 followers, 7 days. */
const DEFAULT_FOLLOWERS = 1000;
const DEFAULT_DAYS = 7;

/** magnozy-be's list cap on tags in one filter (`CONTACT_LIST_TAGS_FILTER_MAX_COUNT`). */
export const TAGS_FILTER_MAX = 10;

/**
 * magnozy-be's search floor: a `q` under 3 characters is not sent (it answers 400).
 * Leading `@` signs and spaces do not count — magnozy-be drops a leading `@` and its spaces
 * (C2) and answers 400 when fewer than 2 other characters remain — so `@ab`, `@  a` and `@@ a`
 * ask nothing.
 */
const SEARCH_MIN_CHARACTERS = 3;

/** magnozy-be's longest username value (Instagram's handle limit, `SEGMENT_USERNAME_MAX_LENGTH`). */
const USERNAME_MAX_CHARACTERS = 30;

/** magnozy-be's lookbacks: a year for activity, 90 days for link clicks. */
const LOOKBACK_MAX_DAYS = 365;
const CLICK_LOOKBACK_MAX_DAYS = 90;

/** A fresh rule of `kind`, at the design's defaults. */
export function newRule(kind: FixedRuleKind): AudienceRule {
  switch (kind) {
    case 'email':
    case 'phone':
      return { kind, value: 'has' };
    case 'followsYou':
    case 'youFollow':
    case 'inFlow':
      return { kind, value: 'yes' };
    case 'followers':
      return { kind, compare: 'more', value: DEFAULT_FOLLOWERS };
    case 'tags':
      return { kind, match: 'any', values: [] };
    case 'username':
      return { kind, match: 'contains', value: '' };
    case 'sourceAutomation':
      return { kind, automationId: '' };
    case 'firstSeen':
      return { kind, days: DEFAULT_DAYS };
    default:
      return { kind, days: DEFAULT_DAYS, automationId: '', post: '' };
  }
}

/** A fresh rule for one custom property, at its type's first operator. */
export function newPropertyRule(property: {
  id: string;
  label: string;
  type: PropertyRuleType;
}): AudienceRule {
  const operator: Record<PropertyRuleType, PropertyOperator> = {
    text: 'contains',
    number: 'more',
    yes_no: 'is',
    date: 'after',
    one_of: 'is',
  };
  return {
    kind: `prop-${property.id}`,
    propertyId: property.id,
    label: property.label,
    type: property.type,
    operator: operator[property.type],
    value: property.type === 'yes_no' ? 'yes' : '',
  };
}

/** Put `rule` in place of the one of its kind, or add it. */
export function upsertRule(
  rules: readonly AudienceRule[],
  rule: AudienceRule,
): AudienceRule[] {
  const at = rules.findIndex((current) => current.kind === rule.kind);
  if (at === -1) return [...rules, rule];
  return rules.map((current, index) => (index === at ? rule : current));
}

const flag = (value: YesNo): string => (value === 'yes' ? 'true' : 'false');

/** One condition of magnozy-be's audience tree (the list's `conditions` JSON). */
export type Condition = Record<string, unknown>;

/** The longest window magnozy-be takes for an engagement rule, in days. */
export const lookbackMaxOf = (kind: EngagementKind): number =>
  kind === 'engClick' ? CLICK_LOOKBACK_MAX_DAYS : LOOKBACK_MAX_DAYS;

const clampDays = (days: number, max: number) => Math.min(max, Math.max(1, days));

/**
 * An engagement rule as a condition, or `null` where magnozy-be has none yet. Its window is the
 * team's calendar days, counted by magnozy-be — never the browser's clock (Round 4 bug 8).
 */
function engagementCondition(
  rule: Extract<AudienceRule, { kind: EngagementKind }>,
): Condition | null {
  const days = clampDays(rule.days, lookbackMaxOf(rule.kind));
  switch (rule.kind) {
    case 'firstSeen':
      return { field: 'active', first_seen_within_days: days };
    case 'engAny':
      return { field: 'active', last_message_within_days: days };
    case 'engMessage':
      // Her last DM, story reply or button tap — a comment is not a message (Round 5 bug 10).
      return { field: 'active', last_direct_message_within_days: days };
    case 'engComment':
      return {
        field: 'commented',
        post: rule.post === undefined || rule.post === '' ? 'any' : rule.post,
        days,
      };
    case 'engClick':
      return {
        field: 'clicked_link',
        state: 'clicked',
        within_days: days,
        ...(rule.automationId ? { automation_id: rule.automationId } : {}),
      };
    case 'engForm':
    case 'engAuto':
      // magnozy-be's `automation` condition (C1): `ran` is a run started within `days`,
      // `gave_details` an email or phone given through an automation within `days`;
      // no `automation_id` is any automation of the account.
      return {
        field: 'automation',
        state: rule.kind === 'engAuto' ? 'ran' : 'gave_details',
        days,
        ...(rule.automationId ? { automation_id: rule.automationId } : {}),
      };
    default:
      return null;
  }
}

const PROPERTY_OPERATORS: Record<PropertyOperator, string> = {
  contains: 'contains',
  is: 'is',
  more: 'greater_than',
  less: 'less_than',
  equals: 'equals',
  after: 'after',
  before: 'before',
  set: 'is_set',
  empty: 'is_not_set',
};

/** A custom property rule as a condition; an empty value adds nothing. */
function propertyCondition(
  rule: Extract<AudienceRule, { kind: PropertyKind }>,
): Condition | null {
  const base = { field: 'property', property_id: rule.propertyId };
  if (rule.operator === 'set' || rule.operator === 'empty') {
    return { ...base, operator: PROPERTY_OPERATORS[rule.operator] };
  }
  const value = rule.value.trim();
  if (rule.type === 'yes_no') return { ...base, operator: 'is', value: value !== 'no' };
  if (!value) return null;
  if (rule.type === 'one_of') return { ...base, operator: 'is_any_of', values: [value] };
  if (rule.type === 'number') {
    const number = Number(value);
    if (!Number.isFinite(number)) return null;
    return { ...base, operator: PROPERTY_OPERATORS[rule.operator], value: number };
  }
  return { ...base, operator: PROPERTY_OPERATORS[rule.operator], value };
}

/** A username rule's handle as magnozy-be reads it — trimmed, no leading `@` — or `null` when unsendable. */
function usernameValue(rule: Extract<AudienceRule, { kind: 'username' }>): string | null {
  const value = rule.value.trim().replace(/^@/, '');
  return value.length > 0 && value.length <= USERNAME_MAX_CHARACTERS ? value : null;
}

/** A username rule as a `username` condition (`contains` or `is`), or `null` when empty. */
export function usernameCondition(
  rule: Extract<AudienceRule, { kind: 'username' }>,
): Condition | null {
  const value = usernameValue(rule);
  if (value === null) return null;
  return { field: 'username', match: rule.match === 'exact' ? 'is' : 'contains', value };
}

/**
 * "Source automation · Any automation" as a condition: everyone whose first automation is
 * known, so a person whose source is "None" leaves the list (Round 5 bug 12).
 */
const ANY_SOURCE_AUTOMATION: Condition = { field: 'came_in', via: 'first_automation' };

/** A rule's condition-tree item, for the rules only the tree can say. */
export function conditionOf(rule: AudienceRule): Condition | null {
  // The list's flat `first_automation_id` names one automation; any of them needs the tree.
  if (rule.kind === 'sourceAutomation') {
    return rule.automationId ? null : ANY_SOURCE_AUTOMATION;
  }
  // The list's flat `username` filter only holds; an exact handle needs the tree.
  if (rule.kind === 'username') {
    return rule.match === 'exact' ? usernameCondition(rule) : null;
  }
  if (isEngagementRule(rule)) return engagementCondition(rule);
  if (isPropertyRule(rule)) return propertyCondition(rule);
  return null;
}

/** The rules magnozy-be reads as a condition tree, as the `conditions` param. */
function conditionsQuery(rules: readonly AudienceRule[]): Record<string, string> {
  const items: Condition[] = [];
  for (const rule of rules) {
    const condition = conditionOf(rule);
    if (condition) items.push(condition);
  }
  return items.length > 0 ? { conditions: JSON.stringify({ op: 'and', items }) } : {};
}

/** A "contains" username rule as the list's `username` filter (an exact one is a condition). */
function usernameQuery(
  rule: Extract<AudienceRule, { kind: 'username' }>,
): Record<string, string> {
  const value = rule.match === 'contains' ? usernameValue(rule) : null;
  return value === null ? {} : { username: value };
}

/** One rule as list query params; an incomplete rule (no tags) adds nothing. */
function ruleQuery(rule: AudienceRule): Record<string, string> {
  if (isPropertyRule(rule)) return {};
  switch (rule.kind) {
    case 'email':
      return { has_email: rule.value === 'has' ? 'true' : 'false' };
    case 'phone':
      return { has_phone: rule.value === 'has' ? 'true' : 'false' };
    case 'followsYou':
      return { is_following_account: flag(rule.value) };
    case 'youFollow':
      return { is_followed_by_account: flag(rule.value) };
    case 'inFlow':
      return { is_in_automation: flag(rule.value) };
    case 'followers':
      return rule.compare === 'more'
        ? { followers_min: String(rule.value + 1) }
        : { followers_max: String(Math.max(0, rule.value - 1)) };
    case 'tags':
      if (rule.values.length === 0) return {};
      return {
        tags: rule.values.slice(0, TAGS_FILTER_MAX).join(','),
        tags_match: rule.match,
      };
    case 'sourceAutomation':
      return rule.automationId ? { first_automation_id: rule.automationId } : {};
    case 'username':
      return usernameQuery(rule);
    default:
      return {};
  }
}

/** The URL state the list reads. */
export interface AudienceQueryInput {
  q: string;
  tag: string;
  sort: AudienceSort;
}

const SORT_QUERY: Record<AudienceSort, Record<string, string>> = {
  recent: { sort: 'last_message_received_at', order: 'desc' },
  newest: { sort: 'first_seen_at', order: 'desc' },
  username: { sort: 'username', order: 'asc' },
};

/**
 * The filters as `GET /app/contacts` params (also the body `filter` of the
 * bulk, delete and export calls, which take the same flat filters). A `tag`
 * from the URL joins a tags rule's values, else stands as its own `any` rule.
 */
export function contactFilterQuery(
  input: Omit<AudienceQueryInput, 'sort'>,
  rules: readonly AudienceRule[],
): Record<string, string> {
  const query: Record<string, string> = {};
  const term = input.q.trim();
  // Sent as typed: magnozy-be drops a leading `@` and its spaces itself (C2, #57).
  if (term.replace(/^[@\s]+/, '').length >= SEARCH_MIN_CHARACTERS) query.q = term;
  const tagsRule = rules.find((rule) => rule.kind === 'tags');
  const withUrlTag = input.tag
    ? upsertRule(rules, {
        kind: 'tags',
        match: tagsRule?.match ?? 'any',
        values: [...new Set([...(tagsRule?.values ?? []), input.tag])],
      })
    : rules;
  for (const rule of withUrlTag) Object.assign(query, ruleQuery(rule));
  Object.assign(query, conditionsQuery(withUrlTag));
  return query;
}

/** The list's full query: the filters plus the sort. */
export function contactListQuery(
  input: AudienceQueryInput,
  rules: readonly AudienceRule[],
): Record<string, string> {
  return { ...contactFilterQuery(input, rules), ...SORT_QUERY[input.sort] };
}
