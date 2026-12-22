import { utf8ByteLength } from '@/lib/utf8-byte-length.ts';

import { isUntestedTrigger } from '../../shared/start-catalog.ts';
import { COMMENT_TRIGGERS, TRIGGER_META } from '../../shared/trigger-catalog.ts';
import {
  BUILDER_LIMITS as LIMITS,
  type BuilderValues,
  HTTPS_URL,
  type LinkButton,
} from './edit.contracts.ts';
import { type BuilderStep, railSteps } from './edit.rail.ts';

/** One reason the automation cannot go live, as an `issue.*` key and the section it lives in. */
export interface BuilderIssue {
  key: string;
  params?: Record<string, number>;
  step: BuilderStep | 'trigger';
}

const HOUR_MS = 3_600_000;

/**
 * Pure: the date window's problem (C-product §2.3 #7, the prototype's `goLiveError`), or
 * `null`: both dates, start before end, at least an hour, and not over already.
 */
export function windowIssue(
  values: Pick<BuilderValues, 'windowOn' | 'windowStart' | 'windowEnd'>,
  now: number,
): 'windowBoth' | 'windowOrder' | 'windowShort' | 'windowEnded' | null {
  if (!values.windowOn) return null;
  const start = new Date(values.windowStart).getTime();
  const end = new Date(values.windowEnd).getTime();
  if (Number.isNaN(start) || Number.isNaN(end)) return 'windowBoth';
  if (start >= end) return 'windowOrder';
  if (end - start < HOUR_MS) return 'windowShort';
  return end <= now ? 'windowEnded' : null;
}

/** Pure: a link button's problem — text and an address, and the address `https://` (D36). */
export function linkIssue(link: LinkButton): 'link' | 'https' | null {
  const title = link.title.trim();
  const url = link.url.trim();
  if (!title || title.length > LIMITS.buttonTitle || !url) return 'link';
  return HTTPS_URL.test(url) ? null : 'https';
}

function whereIssues(
  values: BuilderValues,
  steps: readonly BuilderStep[],
): BuilderIssue[] {
  const issues: BuilderIssue[] = [];
  if (steps.includes('where')) {
    if (values.targetScope === 'specific' && !values.targetMediaId.trim()) {
      issues.push({ key: 'post', step: 'where' });
    }
    if (
      values.targetScope === 'between' &&
      !(values.targetStartsAt && values.targetEndsAt)
    ) {
      issues.push({ key: 'dateRange', step: 'where' });
    }
  }
  if (
    steps.includes('story') &&
    values.targetScope === 'specific' &&
    !values.targetStoryId.trim()
  ) {
    issues.push({ key: 'story', step: 'story' });
  }
  return issues;
}

function triggerIssues(values: BuilderValues): BuilderIssue[] {
  const steps = railSteps(values.triggerType);
  const issues = whereIssues(values, steps);
  const needsWords =
    TRIGGER_META[values.triggerType].hasKeywords &&
    !values.answersAnything &&
    values.keywords.length === 0;
  if (needsWords) issues.push({ key: 'keywords', step: 'keywords' });
  if (steps.includes('questions') && values.starterQuestions.length === 0) {
    issues.push({ key: 'questions', step: 'questions' });
  }
  if (steps.includes('refCode') && !values.refCode.trim()) {
    issues.push({ key: 'refCode', step: 'refCode' });
  }
  return issues;
}

function messageIssues(values: BuilderValues): BuilderIssue[] {
  const issues: BuilderIssue[] = [];
  const first = values.messages[0];
  if (!first || (first.kind === 'text' && !first.text.trim())) {
    issues.push({ key: 'message', step: 'messages' });
  }
  values.messages.forEach((message, index) => {
    if (message.kind !== 'text') return;
    const n = index + 1;
    // magnozy-be's two units (`automation.validator.ts`): with buttons, characters
    // against 640; without, UTF-8 bytes against 1,000 — a Gujarati letter is three.
    const withButtons = message.links.length > 0;
    const tooLong = withButtons
      ? message.text.length > LIMITS.buttonText
      : utf8ByteLength(message.text) > LIMITS.messageText;
    if (tooLong) {
      issues.push({
        key: withButtons ? 'messageButtons' : 'messageLong',
        params: { n },
        step: 'messages',
      });
    }
    const bad = message.links.map(linkIssue).find((issue) => issue !== null);
    if (bad) issues.push({ key: bad, step: 'messages' });
  });
  const isComment = COMMENT_TRIGGERS.includes(values.triggerType);
  const plain =
    values.messages.length === 1 &&
    values.messages[0]?.kind === 'text' &&
    values.messages[0].links.length === 0;
  if (isComment && !values.helloOn && !plain)
    issues.push({ key: 'commentPlain', step: 'hello' });
  return issues;
}

function helloIssues(values: BuilderValues): BuilderIssue[] {
  if (!(railSteps(values.triggerType).includes('hello') && values.helloOn)) return [];
  const issues: BuilderIssue[] = [];
  if (!values.helloText.trim()) issues.push({ key: 'hello', step: 'hello' });
  if (!values.helloButtons.some((button) => button.action === 'next')) {
    issues.push({ key: 'helloButtons', step: 'hello' });
  }
  const bad = values.helloButtons
    .filter((button) => button.action === 'link')
    .map(linkIssue)
    .find((issue) => issue !== null);
  if (bad) issues.push({ key: bad, step: 'hello' });
  return issues;
}

function followIssues(values: BuilderValues): BuilderIssue[] {
  if (!values.followOn) return [];
  const issues: BuilderIssue[] = [];
  const longLabel =
    Math.max(values.followVisit.length, values.followConfirm.length) > LIMITS.buttonTitle;
  if (longLabel) issues.push({ key: 'followLabel', step: 'follow' });
  if (values.followText.length > LIMITS.buttonText)
    issues.push({ key: 'followText', step: 'follow' });
  return issues;
}

function optionalStepIssues(values: BuilderValues): BuilderIssue[] {
  const issues: BuilderIssue[] = [];
  const human =
    railSteps(values.triggerType).includes('publicReply') &&
    values.publicReplyOn &&
    values.humanOn &&
    values.publicReplies.length < LIMITS.humanReplies;
  if (human) issues.push({ key: 'human', step: 'publicReply' });
  issues.push(...helloIssues(values), ...followIssues(values));
  if (values.emailOn && values.emailWordings.length > LIMITS.wordings) {
    issues.push({ key: 'emailWordings', step: 'collect' });
  }
  if (values.phoneOn && values.phoneWordings.length > LIMITS.wordings) {
    issues.push({ key: 'phoneWordings', step: 'collect' });
  }
  return issues;
}

/**
 * Pure: every reason the automation cannot go live yet, in editor order; the footer hint shows
 * the first. magnozy-be checks again on go-live (`409 automation_not_ready`). A way to start
 * still waiting on Meta comes first: nothing else the member fixes lets it go live (bug 49).
 */
export function goLiveIssues(values: BuilderValues, now: number): BuilderIssue[] {
  const issues: BuilderIssue[] = [];
  if (isUntestedTrigger(values.triggerType))
    issues.push({ key: 'notOffered', step: 'trigger' });
  if (!values.name.trim()) issues.push({ key: 'name', step: 'trigger' });
  issues.push(...triggerIssues(values));
  const window = windowIssue(values, now);
  if (window) issues.push({ key: window, step: 'trigger' });
  issues.push(...optionalStepIssues(values), ...messageIssues(values));
  return issues;
}
