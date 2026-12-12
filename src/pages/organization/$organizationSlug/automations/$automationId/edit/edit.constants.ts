import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';

import type { BuilderStep } from './edit.rail.ts';

/** The builder's copy: its own namespace (`automationBuilder.json`). */
export const BUILDER_NS = I18N_NAMESPACES.automationBuilder;

/** Pure: maps every key of one copy group to its dotted path (group, dot, key). */
function group<G extends string, K extends string>(
  name: G,
  keys: readonly K[],
): { readonly [P in K]: `${G}.${P}` } {
  return Object.fromEntries(keys.map((key) => [key, `${name}.${key}`])) as {
    readonly [P in K]: `${G}.${P}`;
  };
}

/** Key paths in `automationBuilder.json`. */
export const BUILDER_KEYS = {
  aria: 'aria',
  header: group('header', [
    'nameAria',
    'namePlaceholder',
    'close',
    'pause',
    'pauseAria',
    'goLive',
    'goLiveTip',
  ]),
  status: (value: 'draft' | 'live' | 'paused' | 'stopped') => `status.${value}`,
  health: (value: 'degraded' | 'stopped') => `health.${value}`,
  railAria: 'rail.aria',
  step: (step: BuilderStep) => `rail.${step}`,
  tabs: group('tabs', ['aria', 'edit', 'preview']),
  footer: group('footer', [
    'close',
    'saveDraft',
    'saveChanges',
    'saving',
    'goLive',
    'hintDraft',
    'hintLive',
    'hintPaused',
    'hintReady',
  ]),
  toast: group('toast', [
    'savedDraft',
    'savedLive',
    'savedPaused',
    'needName',
    'conflict',
    'copyDiscarded',
    'viewer',
    'duplicateWord',
    'keywordLimit',
    'questionLimit',
    'startChanged',
  ]),
  copyGuard: group('copyGuard', ['title', 'body', 'keep', 'cancel', 'discard']),
  load: group('load', ['error', 'loading']),
  viewerBanner: 'viewer.banner',
  issue: (key: string) => `issue.${key}`,
  trigger: group('trigger', ['title', 'change', 'changeAria']),
  window: group('window', ['label', 'switchAria', 'starts', 'ends']),
  where: group('where', [
    'title',
    'any',
    'next',
    'between',
    'specific',
    'postId',
    'postIdHelp',
    'from',
    'to',
    'hide',
    'firstOnly',
  ]),
  story: group('story', ['title', 'any', 'specific', 'storyId']),
  keywords: group('keywords', [
    'title',
    'help',
    'placeholder',
    'remove',
    'anything',
    'oftenUsed',
    'add',
    'used',
  ]),
  questions: group('questions', ['title', 'help', 'placeholder']),
  refCode: group('refCode', ['title', 'help', 'placeholder']),
  publicReply: group('publicReply', [
    'title',
    'switchAria',
    'random',
    'placeholder',
    'mention',
    'human',
    'remove',
  ]),
  hello: group('hello', [
    'title',
    'switchAria',
    'message',
    'placeholder',
    'buttons',
    'buttonPlaceholder',
    'action',
    'next',
    'link',
    'url',
    'add',
    'remove',
  ]),
  follow: group('follow', [
    'title',
    'switchAria',
    'placeholder',
    'visit',
    'confirm',
    'note',
  ]),
  collect: group('collect', [
    'title',
    'email',
    'phone',
    'help',
    'placeholder',
    'order',
    'creator',
    'creatorNote',
    'remove',
  ]),
  messages: group('messages', [
    'title',
    'always',
    'label',
    'placeholder',
    'addLink',
    'editLink',
    'removeLink',
    'wait',
    'up',
    'down',
    'remove',
    'add',
    'kept',
  ]),
  waitValue: (minutes: number) => `messages.waitValue.${minutes}`,
  link: group('link', ['addTitle', 'editTitle', 'text', 'url', 'cancel', 'add', 'save']),
  tags: group('tags', ['title', 'help', 'placeholder', 'remove']),
  seed: group('seed', [
    'helloText',
    'helloButton',
    'followText',
    'followVisit',
    'followConfirm',
    'emailWording',
    'phoneWording',
    'message',
    'publicReplies',
    'starterQuestions',
  ]),
  preview: group('preview', [
    'eyebrow',
    'tabsAria',
    'post',
    'story',
    'inbox',
    'dm',
    'play',
    'stop',
    'playAria',
    'stopAria',
    'anyPost',
    'likes',
    'viewComments',
    'commenter',
    'publicReply',
    'addComment',
    'storyReply',
    'inboxNow',
    'notification',
    'typing',
    'empty',
    'done',
  ]),
  goLive: group('goLive', ['title', 'body', 'action', 'cancel']),
} as const;

/** Stable selectors of the builder (C-product §3.3). */
export const BUILDER_TEST_IDS = {
  sheet: 'builder-sheet',
  name: 'builder-name',
  close: 'builder-close',
  footerClose: 'builder-footer-close',
  save: 'builder-save',
  goLive: 'builder-golive',
  goLiveFooter: 'builder-golive-footer',
  goLiveConfirm: 'builder-golive-confirm',
  goLiveCancel: 'builder-golive-cancel',
  pause: 'builder-pause',
  hint: 'builder-hint',
  step: (step: BuilderStep) => `builder-step-${step}`,
  section: (step: BuilderStep | 'trigger') => `builder-section-${step}`,
  tab: (tab: 'edit' | 'preview') => `builder-tab-${tab}`,
  previewTab: (tab: 'src' | 'inbox' | 'dm') => `builder-preview-tab-${tab}`,
  dryRun: 'builder-dryrun',
  viewerBanner: 'builder-viewer-banner',
  copyKeep: 'builder-copy-keep',
  copyDiscard: 'builder-copy-discard',
  change: 'builder-trigger-change',
} as const;

/**
 * Builder timings (KICKOFF §6, C-product §2.3 #9 and #14): the preview follows a hovered
 * section after 130ms, a rail jump locks the scroll-spy for 800ms, and the dry run shows each
 * step 2100ms, the notification 2300ms and the closing frame 1900ms.
 */
export const BUILDER_TIMING_MS = {
  hoverSync: 130,
  spyLock: 800,
} as const;

/**
 * Frame durations in milliseconds for the preview's dry run (each step, the notification,
 * the end).
 */
export const DRY_RUN_TIMINGS = {
  step: 2100,
  notification: 2300,
  end: 1900,
} as const;
