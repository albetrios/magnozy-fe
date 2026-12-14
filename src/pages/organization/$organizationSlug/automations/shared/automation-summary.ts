import type { AutomationRow } from './automation-contracts.ts';

/**
 * What a list row says about an automation (automations.md › Row anatomy): the words it
 * listens for, the first message it sends (and how many follow), and the followers its
 * follow step gained (`null` while it has gained none).
 */
export interface AutomationSummary {
  keywords: string[];
  firstMessage: string | null;
  /** Its first button's title — the row's short message summary. */
  firstButton: string | null;
  moreMessages: number;
  followersGained: number | null;
}

/**
 * Pure: the row summary of one automation, from the list row's `summary` and its
 * all-time `followers_count`. An automation that answers anything shows no keywords.
 */
export function automationSummaryOf(
  row: Pick<
    AutomationRow,
    | 'answersAnything'
    | 'keywords'
    | 'firstMessage'
    | 'firstButtonTitle'
    | 'messageCount'
    | 'followersCount'
  >,
): AutomationSummary {
  return {
    keywords: row.answersAnything ? [] : row.keywords,
    firstMessage: row.firstMessage,
    firstButton: row.firstButtonTitle,
    moreMessages: row.firstMessage === null ? 0 : Math.max(0, row.messageCount - 1),
    followersGained: row.followersCount > 0 ? row.followersCount : null,
  };
}
