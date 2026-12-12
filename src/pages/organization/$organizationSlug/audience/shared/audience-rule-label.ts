import type { TFunction } from 'i18next';

import { AUDIENCE_KEYS } from '../audience.constants.ts';
import type { AudienceRule } from './audience-filters.ts';

const CHIPS = AUDIENCE_KEYS.rules.chips;

/** A rule's chip label, in audience.md's words ("Has an email", "Tags · has any of vip"). */
export function ruleLabel(
  rule: AudienceRule,
  t: TFunction,
  formatNumber: (value: number) => string,
): string {
  switch (rule.kind) {
    case 'email':
      return t(rule.value === 'has' ? CHIPS.hasEmail : CHIPS.noEmail);
    case 'phone':
      return t(rule.value === 'has' ? CHIPS.hasPhone : CHIPS.noPhone);
    case 'followsYou':
      return t(rule.value === 'yes' ? CHIPS.followsYou : CHIPS.notFollowsYou);
    case 'youFollow':
      return t(rule.value === 'yes' ? CHIPS.youFollow : CHIPS.notYouFollow);
    case 'inFlow':
      return t(rule.value === 'yes' ? CHIPS.inFlow : CHIPS.notInFlow);
    case 'followers':
      return t(rule.compare === 'more' ? CHIPS.followersMore : CHIPS.followersLess, {
        value: formatNumber(rule.value),
      });
    case 'tags': {
      if (rule.values.length === 0) return t(CHIPS.tagsEmpty);
      const key = { any: CHIPS.tagsAny, all: CHIPS.tagsAll, none: CHIPS.tagsNone }[
        rule.match
      ];
      return t(key, { tags: rule.values.join(', ') });
    }
    default:
      return t(CHIPS.firstSeen, { count: rule.days });
  }
}
