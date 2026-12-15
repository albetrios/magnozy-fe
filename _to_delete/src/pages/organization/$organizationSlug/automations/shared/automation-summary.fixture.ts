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

/** Words a name holds that make no keyword. */
const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'your',
  'with',
  'from',
  'when',
  'they',
  'their',
  'that',
  'this',
  'keyword',
  'reply',
  'story',
  'comment',
  'comments',
  'reel',
  'post',
  'new',
]);

/** Sample replies, in the prototype's voice (H:7100 seeds). */
const SAMPLE_MESSAGES = [
  {
    text: 'Here is the guide you asked for. Tap below to open it.',
    button: 'Get the guide',
  },
  {
    text: 'Thanks for the reply! Your freebie is one tap away.',
    button: 'Download freebie',
  },
  { text: 'Our prices are all on one page. Have a look.', button: 'See pricing' },
  { text: 'Here is your checklist, ready to save.', button: 'Grab checklist' },
] as const;

/** Pure: a stable small number for an id (FNV-1a), so the same row always reads the same. */
function hashOf(id: string): number {
  let hash = 2_166_136_261;
  for (const char of id) {
    hash ^= char.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16_777_619);
  }
  return Math.abs(hash);
}

/** Pure: up to two keywords taken from the automation's name. */
function keywordsOf(name: string): string[] {
  const words = name
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word));
  return [...new Set(words)].slice(0, 2);
}

/**
 * The row summary of one automation. The followers gained are the row's own
 * `followers_count` (magnozy-be B9).
 *
 * REPLACE_WITH_API: GET /api/v1/app/automations — the list rows carry no keywords, first
 * message, first button or flow message count yet (D111; B9 added only the all-time
 * `followers_count` and `messages_count`). Until magnozy-be adds `summary: { keywords,
 * first_message, first_button_title, message_count }` to each row, this derives a stable
 * sample from the row's id and name. Drafts without a message say so.
 */
export function automationSummaryOf(
  row: Pick<
    AutomationRow,
    'id' | 'name' | 'status' | 'answersAnything' | 'followersCount'
  >,
): AutomationSummary {
  const hash = hashOf(row.id);
  const message =
    row.status === 'draft' && hash % 3 === 0
      ? null
      : (SAMPLE_MESSAGES[hash % SAMPLE_MESSAGES.length] ?? null);
  return {
    keywords: row.answersAnything ? [] : keywordsOf(row.name),
    firstMessage: message?.text ?? null,
    firstButton: message?.button ?? null,
    moreMessages: message ? hash % 3 : 0,
    followersGained: row.followersCount > 0 ? row.followersCount : null,
  };
}
