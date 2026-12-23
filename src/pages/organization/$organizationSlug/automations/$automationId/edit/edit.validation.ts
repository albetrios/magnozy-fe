import { utf8ByteLength } from '@/lib/utf8-byte-length.ts';
import {
  brokenLinkPromise,
  holdsLink,
  missingStarterLink,
} from '@/shared/app/starter-message.ts';

import type { PlanLockableFeature } from '../../shared/plan-locks.ts';
import { isUntestedTrigger } from '../../shared/start-catalog.ts';
import {
  COMMENT_TRIGGERS,
  hasHelloStep,
  TRIGGER_META,
} from '../../shared/trigger-catalog.ts';
import {
  BUILDER_LIMITS as LIMITS,
  type BuilderValues,
  HTTPS_URL,
  INSTAGRAM_ID,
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

/** Pure: the post or story ID in what was typed or pasted — trimmed, '' when it is none (a link). */
export function mediaIdOf(typed: string): string {
  const id = typed.trim();
  return INSTAGRAM_ID.test(id) ? id : '';
}

/**
 * The problems magnozy-be refuses a save for, not only a go-live: "One post" with none picked, and
 * a pasted post or story ID that is no ID (#20). While one is the first problem, Save is off.
 */
const SAVE_BLOCKING_ISSUES: readonly string[] = ['post', 'postId', 'storyId'];

/** Pure: whether a problem stops Save too. */
export function blocksSave(issue: BuilderIssue | undefined): boolean {
  return issue !== undefined && SAVE_BLOCKING_ISSUES.includes(issue.key);
}

/** Pure: the picked ID's problem — `none` when empty, `wrong` when it is no ID — or `null`. */
function mediaIdIssue(
  typed: string,
  { none, wrong }: { none: string; wrong: string },
): string | null {
  if (!typed.trim()) return none;
  return mediaIdOf(typed) ? null : wrong;
}

function whereIssues(
  values: BuilderValues,
  steps: readonly BuilderStep[],
): BuilderIssue[] {
  const issues: BuilderIssue[] = [];
  if (steps.includes('where')) {
    if (values.targetScope === 'specific') {
      const key = mediaIdIssue(values.targetMediaId, { none: 'post', wrong: 'postId' });
      if (key) issues.push({ key, step: 'where' });
    }
    if (
      values.targetScope === 'between' &&
      !(values.targetStartsAt && values.targetEndsAt)
    ) {
      issues.push({ key: 'dateRange', step: 'where' });
    }
  }
  if (steps.includes('story') && values.targetScope === 'specific') {
    const key = mediaIdIssue(values.targetStoryId, { none: 'story', wrong: 'storyId' });
    if (key) issues.push({ key, step: 'story' });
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

/**
 * Pure: the starter message left without the link button it promises (#16), as an issue — or, on
 * a comment start with the hello off, where no link fits, the one that says how to get out.
 * Then the ready-made hello or follow request whose promised link no message gives (#24): `n` is
 * there only when message 1 can take the link button, so Go live opens its link box.
 */
function starterIssues(values: BuilderValues): BuilderIssue[] {
  const isCommentStart = COMMENT_TRIGGERS.includes(values.triggerType);
  const messages = values.messages.map((message) =>
    message.kind === 'text'
      ? { text: message.text, hasLink: message.links.length > 0 }
      : { text: null, hasLink: holdsLink(message.raw) },
  );
  const missing = missingStarterLink({
    isCommentStart,
    helloOn: values.helloOn,
    messages,
  });
  if (!missing) {
    const helloOn = values.helloOn && hasHelloStep(values.triggerType);
    const promise = brokenLinkPromise({ ...values, helloOn, messages });
    if (!promise) return [];
    const canAddLink =
      values.messages[0]?.kind === 'text' && (helloOn || !isCommentStart);
    return [
      {
        key: promise === 'hello' ? 'helloLink' : 'followLink',
        ...(canAddLink ? { params: { n: 1 } } : {}),
        step: 'messages',
      },
    ];
  }
  const key = missing.canAddLink ? 'starterLink' : 'starterWords';
  return [{ key, params: { n: missing.n }, step: 'messages' }];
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
  issues.push(...starterIssues(values));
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

/** No part locked: the plan read loads, failed, or the plan has every part. */
const NO_LOCKS: ReadonlySet<PlanLockableFeature> = new Set();

/** The problems a plan change alone fixes ({@link planLockIssues}). */
const PLAN_LOCK_ISSUES: readonly string[] = ['planHuman', 'planEmail', 'planPhone'];

/** Pure: whether a problem is a part the plan leaves off — worth reading the plan again for. */
export function isPlanLock(issue: BuilderIssue | undefined): boolean {
  return issue !== undefined && PLAN_LOCK_ISSUES.includes(issue.key);
}

/**
 * Pure: the switched-on parts the plan leaves off (AU-L3) — magnozy-be refuses each at go-live
 * (`plan_lacks_feature`). Only a part this way to start shows counts, as only that one is saved on.
 */
function planLockIssues(
  values: BuilderValues,
  locks: ReadonlySet<PlanLockableFeature>,
): BuilderIssue[] {
  const steps = railSteps(values.triggerType);
  const parts: (BuilderIssue & { feature: PlanLockableFeature; on: boolean })[] = [
    {
      feature: 'reply_like_person',
      on: values.publicReplyOn && values.humanOn,
      key: 'planHuman',
      step: 'publicReply',
    },
    { feature: 'email_ask', on: values.emailOn, key: 'planEmail', step: 'collect' },
    { feature: 'phone_ask', on: values.phoneOn, key: 'planPhone', step: 'collect' },
  ];
  return parts
    .filter(({ feature, on, step }) => {
      const isShown = step !== 'trigger' && steps.includes(step);
      return on && isShown && locks.has(feature);
    })
    .map(({ key, step }) => ({ key, step }));
}

/**
 * Pure: every reason the automation cannot go live yet, in editor order; the footer hint shows
 * the first. magnozy-be checks again on go-live (`409 automation_not_ready`). A way to start
 * still waiting on Meta comes first: nothing else the member fixes lets it go live (bug 49). A
 * switched-on part the plan lacks (`locks`) is one of them (AU-L3); it never holds a Save.
 */
export function goLiveIssues(
  values: BuilderValues,
  now: number,
  locks: ReadonlySet<PlanLockableFeature> = NO_LOCKS,
): BuilderIssue[] {
  const issues: BuilderIssue[] = [];
  if (isUntestedTrigger(values.triggerType))
    issues.push({ key: 'notOffered', step: 'trigger' });
  if (!values.name.trim()) issues.push({ key: 'name', step: 'trigger' });
  issues.push(...triggerIssues(values));
  const window = windowIssue(values, now);
  if (window) issues.push({ key: window, step: 'trigger' });
  issues.push(
    ...planLockIssues(values, locks),
    ...optionalStepIssues(values),
    ...messageIssues(values),
  );
  return issues;
}
