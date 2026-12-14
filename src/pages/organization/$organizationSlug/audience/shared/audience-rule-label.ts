import type { TFunction } from 'i18next';

import { AUDIENCE_KEYS } from '../audience.constants.ts';
import {
  type AudienceRule,
  type EngagementKind,
  isEngagementRule,
  isPropertyRule,
  WHEN_PRESETS,
} from './audience-filters.ts';

const CHIPS = AUDIENCE_KEYS.rules.chips;

/** An engagement rule's window, in words ("today", "in the last 7 days"). */
function whenLabel(days: number, custom: boolean | undefined, t: TFunction): string {
  const preset = !custom && (WHEN_PRESETS as readonly number[]).includes(days);
  if (preset && days === 1) return t(CHIPS.whenToday);
  return t(CHIPS.whenDays, { count: Math.max(1, days) });
}

/** A custom property rule's label ("Plan is set", "Spend more than 50"). */
function propertyLabel(
  rule: Extract<AudienceRule, { kind: `prop-${string}` }>,
  t: TFunction,
): string {
  const name = rule.label;
  if (rule.operator === 'set') return t(CHIPS.propSet, { name });
  if (rule.operator === 'empty') return t(CHIPS.propEmpty, { name });
  if (rule.type === 'yes_no')
    return t(rule.value === 'no' ? CHIPS.propNo : CHIPS.propYes, { name });
  const value = rule.value.trim();
  if (!value) return t(CHIPS.propPending, { name });
  const key: Partial<Record<typeof rule.operator, string>> = {
    more: CHIPS.propMore,
    less: CHIPS.propLess,
    equals: CHIPS.propEquals,
    after: CHIPS.propAfter,
    before: CHIPS.propBefore,
    contains: CHIPS.propContains,
    is: CHIPS.propIs,
  };
  return t(key[rule.operator] ?? CHIPS.propIs, { name, value });
}

/** The yes/no rules' chip pair: [when it holds, when it does not]. */
const YES_NO_CHIPS = {
  email: [CHIPS.hasEmail, CHIPS.noEmail],
  phone: [CHIPS.hasPhone, CHIPS.noPhone],
  followsYou: [CHIPS.followsYou, CHIPS.notFollowsYou],
  youFollow: [CHIPS.youFollow, CHIPS.notYouFollow],
  inFlow: [CHIPS.inFlow, CHIPS.notInFlow],
} as const;

/** An engagement rule's chip: "Sent a message · last 7 days · with Welcome flow". */
function engagementLabel(
  rule: Extract<AudienceRule, { kind: EngagementKind }>,
  t: TFunction,
): string {
  const base = t(CHIPS.engagement, {
    rule: t(AUDIENCE_KEYS.rules.kinds[rule.kind]),
    when: whenLabel(rule.days, rule.custom, t),
  });
  // An empty post name falls back to the post id.
  const postPart =
    rule.postName === undefined || rule.postName === '' ? rule.post : rule.postName;
  const parts = [
    rule.automationId ? rule.automationName : '',
    rule.post ? postPart : '',
  ].filter(Boolean);
  return parts.reduce<string>((label, part) => t(CHIPS.withPart, { label, part }), base);
}

/** A rule's chip label, in audience.md's words ("Has an email", "Tags · has any of vip"). */
export function ruleLabel(
  rule: AudienceRule,
  t: TFunction,
  formatNumber: (value: number) => string,
): string {
  if (isPropertyRule(rule)) return propertyLabel(rule, t);
  if (isEngagementRule(rule)) return engagementLabel(rule, t);
  switch (rule.kind) {
    case 'email':
    case 'phone':
    case 'followsYou':
    case 'youFollow':
    case 'inFlow': {
      const [on, off] = YES_NO_CHIPS[rule.kind];
      return t(rule.value === 'has' || rule.value === 'yes' ? on : off);
    }
    case 'followers':
      return t(rule.compare === 'more' ? CHIPS.followersMore : CHIPS.followersLess, {
        value: formatNumber(rule.value),
      });
    case 'username':
      if (!rule.value.trim()) return t(CHIPS.usernameEmpty);
      return t(rule.match === 'exact' ? CHIPS.usernameIs : CHIPS.usernameContains, {
        value: rule.value.trim(),
      });
    case 'sourceAutomation':
      return rule.automationId
        ? t(CHIPS.source, { name: rule.automationName ?? rule.automationId })
        : t(CHIPS.sourceAny);
    case 'tags': {
      if (rule.values.length === 0) return t(CHIPS.tagsEmpty);
      const key = { any: CHIPS.tagsAny, all: CHIPS.tagsAll, none: CHIPS.tagsNone }[
        rule.match
      ];
      return t(key, { tags: rule.values.join(', ') });
    }
  }
}
