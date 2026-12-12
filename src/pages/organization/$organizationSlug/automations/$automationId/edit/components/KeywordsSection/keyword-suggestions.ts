import type { TriggerFamily } from '../../../../shared/trigger-catalog.ts';

/** "Often used" words per family (automation-builder.md › Timeline sections, row 3). */
const SUGGESTIONS: Record<'comments' | 'stories' | 'dms', readonly string[]> = {
  comments: ['link', 'price', 'info', 'guide', 'yes'],
  stories: ['yes', 'me', 'send', 'want', 'info'],
  dms: ['pricing', 'info', 'help', 'start', 'book'],
};

/** Pure: the suggestions for a trigger family (live and ad comments use the comment words). */
export function suggestionsFor(family: TriggerFamily): readonly string[] {
  if (family === 'stories' || family === 'dms') return SUGGESTIONS[family];
  return SUGGESTIONS.comments;
}
