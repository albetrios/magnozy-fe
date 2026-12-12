import { startOptionOf } from '../../../../shared/start-catalog.ts';
import type { BuilderValues } from '../../edit.contracts.ts';
import { valuesFromSeed } from '../../edit.mapping.ts';

const TEST_COPY = {
  helloText: 'Hi',
  helloButton: 'Send it',
  followText: 'Follow',
  followVisit: 'Visit',
  followConfirm: 'Done',
  emailWording: 'Email?',
  phoneWording: 'Phone?',
  message: 'Here it is',
  publicReplies: ['a', 'b', 'c'],
  starterQuestions: ['Prices?'],
};

/** Pure: fresh-draft values of a picker row, for the section tests. */
export function testValues(
  startId = 'comment',
  over: Partial<BuilderValues> = {},
): BuilderValues {
  const seed = startOptionOf(startId)?.seed;
  if (!seed) throw new Error(`unknown start ${startId}`);
  return { ...valuesFromSeed(seed, TEST_COPY), ...over };
}
