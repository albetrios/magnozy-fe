/**
 * The audience's filter rules (audience.md "Filter rule") and how each maps to
 * `GET /app/contacts`'s flat filters. Rules live in the page's `useState`;
 * `q`, `tag` and `sort` live in the URL (`audience.search.ts`).
 */

/** Yes / no for a relationship rule. */
export type YesNo = 'yes' | 'no';

/** One rule the filter popover can hold. */
export type AudienceRule =
  | { kind: 'email'; value: 'has' | 'none' }
  | { kind: 'phone'; value: 'has' | 'none' }
  | { kind: 'followsYou'; value: YesNo }
  | { kind: 'youFollow'; value: YesNo }
  | { kind: 'inFlow'; value: YesNo }
  | { kind: 'followers'; compare: 'more' | 'less'; value: number }
  | { kind: 'tags'; match: 'any' | 'all' | 'none'; values: string[] }
  | { kind: 'firstSeen'; days: number };

/** Every rule kind, in the popover's order. */
export const RULE_KINDS = [
  'email',
  'phone',
  'followsYou',
  'youFollow',
  'inFlow',
  'followers',
  'tags',
  'firstSeen',
] as const satisfies readonly AudienceRule['kind'][];

/** One rule kind. */
export type RuleKind = (typeof RULE_KINDS)[number];

/** The design's defaults: 1,000 followers, 7 days. */
export const DEFAULT_FOLLOWERS = 1000;
export const DEFAULT_DAYS = 7;

/** meepzo-be's list cap on tags in one filter (`CONTACT_LIST_TAGS_FILTER_MAX_COUNT`). */
export const TAGS_FILTER_MAX = 10;

/** meepzo-be's search floor: a `q` under 3 characters is not sent (it answers 400). */
export const SEARCH_MIN_CHARACTERS = 3;

const DAY_MS = 86_400_000;

/** A fresh rule of `kind`, at the design's defaults. */
export function newRule(kind: RuleKind): AudienceRule {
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
    default:
      return { kind: 'firstSeen', days: DEFAULT_DAYS };
  }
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

/** One rule as list query params; an incomplete rule (no tags) adds nothing. */
function ruleQuery(rule: AudienceRule, now: number): Record<string, string> {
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
    default:
      return {
        first_seen_from: new Date(now - Math.max(1, rule.days) * DAY_MS).toISOString(),
      };
  }
}

/** The URL state the list reads. */
export interface AudienceQueryInput {
  q: string;
  tag: string;
  sort: AudienceSort;
}

/** The list's sort choices (meepzo-be `CONTACT_SORT_FIELDS`). */
export const AUDIENCE_SORTS = ['recent', 'newest', 'username'] as const;

/** One sort. */
export type AudienceSort = (typeof AUDIENCE_SORTS)[number];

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
  now: number,
): Record<string, string> {
  const query: Record<string, string> = {};
  const term = input.q.trim();
  if (term.length >= SEARCH_MIN_CHARACTERS) query.q = term;
  const tagsRule = rules.find((rule) => rule.kind === 'tags');
  const withUrlTag = input.tag
    ? upsertRule(rules, {
        kind: 'tags',
        match: tagsRule?.match ?? 'any',
        values: [...new Set([...(tagsRule?.values ?? []), input.tag])],
      })
    : rules;
  for (const rule of withUrlTag) Object.assign(query, ruleQuery(rule, now));
  return query;
}

/** The list's full query: the filters plus the sort. */
export function contactListQuery(
  input: AudienceQueryInput,
  rules: readonly AudienceRule[],
  now: number,
): Record<string, string> {
  return { ...contactFilterQuery(input, rules, now), ...SORT_QUERY[input.sort] };
}
