import type { StatusFilter } from './automations.search.ts';
import type {
  DisplayStatus,
  ProblemKind,
  TriggerType,
} from './shared/automation-contracts.ts';
import type { BackfillRefusal } from './shared/automation-errors.ts';
import type { PlanLockableFeature } from './shared/plan-locks.ts';

/** The automations family's copy: its own namespace, loaded with the list route. */
export { AUTOMATIONS_NS } from './shared/automations-i18n.ts';

/** The stops magnozy-be names (`AUTOMATION_STOPPED_REASONS`) that the row has words for. */
const STOPPED_REASONS = ['bad_text', 'post_deleted'] as const;

/** Key paths in `automations.json`. */
export const AUTOMATIONS_KEYS = {
  title: 'title',
  hero: {
    live: 'hero.live',
    lineAnswering: 'hero.lineAnswering',
    noneLive: 'hero.noneLive',
    lineNoneLive: 'hero.lineNoneLive',
    noneAnswering: 'hero.noneAnswering',
    lineNoneAnswering: 'hero.lineNoneAnswering',
    paused: 'hero.paused',
    linePaused: 'hero.linePaused',
    linePausedViewer: 'hero.linePausedViewer',
    resume: 'hero.resume',
    runs: 'hero.runs',
    lineRuns: 'hero.lineRuns',
    sub: 'hero.sub',
    subFollowers: 'hero.subFollowers',
    subNoAccount: 'hero.subNoAccount',
  },
  rail: {
    statusMenu: 'rail.statusMenu',
    status: (value: StatusFilter | 'all') => `rail.status.${value}`,
    showAll: 'rail.showAll',
    healthAria: 'rail.healthAria',
    healthTip: 'rail.healthTip',
    healthTipAlert: 'rail.healthTipAlert',
    health: (value: 'any' | 'healthy' | 'degraded' | 'stopped') => `rail.health.${value}`,
    sortAria: 'rail.sortAria',
    sortTip: 'rail.sortTip',
    sort: (value: 'newest' | 'name' | 'lastTriggered') => `rail.sort.${value}`,
    search: 'rail.search',
    new: 'rail.new',
  },
  row: {
    openLabel: 'row.openLabel',
    moreAria: 'row.moreAria',
    moreTip: 'row.moreTip',
    menuLabel: 'row.menuLabel',
    updated: 'row.updated',
    ago: (unit: 'now' | 'minutes' | 'hours' | 'days') => `row.ago.${unit}`,
    keyword: 'row.keyword',
    or: 'row.or',
    aMessage: 'row.aMessage',
    noMessageShort: 'row.noMessageShort',
    noMessage: 'row.noMessage',
    infoMore: 'row.infoMore',
    infoAria: 'row.infoAria',
    followersAria: 'row.followersAria',
    noFollowStep: 'row.noFollowStep',
    anything: 'row.anything',
    theirWords: 'row.theirWords',
    chipDates: 'row.chipDates',
    chipAnything: 'row.chipAnything',
    needsAttention: 'row.needsAttention',
    statsAria: 'row.statsAria',
    tappedAria: 'row.tappedAria',
    noTaps: 'row.noTaps',
    runs: 'row.runs',
    followers: 'row.followers',
    tapped: 'row.tapped',
    empty: 'row.empty',
    /** Why magnozy-be stopped it, in words; a reason this frontend does not know reads `other`. */
    stoppedWhy: (reason: string) =>
      `row.stoppedWhy.${STOPPED_REASONS.find((known) => known === reason) ?? 'other'}`,
  },
  status: (value: DisplayStatus) => `status.${value}`,
  menu: {
    goLive: 'menu.goLive',
    resume: 'menu.resume',
    pause: 'menu.pause',
    duplicate: 'menu.duplicate',
    answerMissed: 'menu.answerMissed',
    delete: 'menu.delete',
  },
  confirm: {
    goLive: {
      title: 'confirm.goLive.title',
      body: 'confirm.goLive.body',
      action: 'confirm.goLive.action',
    },
    resume: {
      title: 'confirm.resume.title',
      body: 'confirm.resume.body',
      action: 'confirm.resume.action',
    },
    pause: {
      title: 'confirm.pause.title',
      body: 'confirm.pause.body',
      keep: 'confirm.pause.keep',
      action: 'confirm.pause.action',
      cancel: 'confirm.pause.cancel',
    },
    delete: {
      title: 'confirm.delete.title',
      body: 'confirm.delete.body',
      action: 'confirm.delete.action',
      cancel: 'confirm.delete.cancel',
    },
    notReady: {
      title: 'confirm.notReady.title',
      body: 'confirm.notReady.body',
      action: 'confirm.notReady.action',
      cancel: 'confirm.notReady.cancel',
      noKeywords: 'confirm.notReady.noKeywords',
      noLink: 'confirm.notReady.noLink',
      noLinkHere: 'confirm.notReady.noLinkHere',
    },
    answerMissed: {
      title: 'confirm.answerMissed.title',
      body: 'confirm.answerMissed.body',
      days: 'confirm.answerMissed.days',
      limit: 'confirm.answerMissed.limit',
      action: 'confirm.answerMissed.action',
      cancel: 'confirm.answerMissed.cancel',
    },
  },
  toast: {
    live: 'toast.live',
    firstLive: 'toast.firstLive',
    resumed: 'toast.resumed',
    pausedKeep: 'toast.pausedKeep',
    pausedCancel: 'toast.pausedCancel',
    duplicated: 'toast.duplicated',
    deleted: 'toast.deleted',
    restored: 'toast.restored',
    restoredLive: 'toast.restoredLive',
    restoredPaused: 'toast.restoredPaused',
    locked: 'toast.locked',
    viewer: 'toast.viewer',
    problemsHidden: 'toast.problemsHidden',
    planLacksFeature: 'toast.planLacksFeature',
    planLacksPart: (part: PlanLockableFeature) => `toast.planLacksPart.${part}`,
    notOffered: 'toast.notOffered',
    notOfferedUnnamed: 'toast.notOfferedUnnamed',
    backfillStarted: 'toast.backfillStarted',
    backfillRefused: (reason: BackfillRefusal) => `toast.backfillRefused.${reason}`,
  },
  problems: {
    region: 'problems.region',
    title: 'problems.title',
    hide: 'problems.hide',
    badge: (value: 'stopped' | 'degraded' | 'account') => `problems.badge.${value}`,
    text: (kind: ProblemKind) => `problems.kind.${kind}.text`,
    detail: (kind: ProblemKind) => `problems.kind.${kind}.detail`,
    fix: (kind: ProblemKind) => `problems.kind.${kind}.fix`,
    account: 'problems.account',
    askAdmin: 'problems.askAdmin',
    business: {
      region: 'problems.business.region',
      title: 'problems.business.title',
      body: 'problems.business.body',
      fix: 'problems.business.fix',
    },
  },
  list: {
    loading: 'list.loading',
    error: 'list.error',
    loadMore: 'list.loadMore',
    noAccountTitle: 'list.noAccount.title',
    noAccountBody: 'list.noAccount.body',
    noAccountAdminBody: 'list.noAccount.adminBody',
    noAccountCta: 'list.noAccount.cta',
  },
  empty: {
    freshTitle: 'empty.fresh.title',
    freshBody: 'empty.fresh.body',
    filtered: (reason: 'search' | StatusFilter | 'health') => `empty.filtered.${reason}`,
    filteredBody: 'empty.filtered.body',
    showAll: 'empty.filtered.showAll',
    heldBackTitle: 'empty.heldBack.title',
    heldBackBody: 'empty.heldBack.body',
    heldBackAction: 'empty.heldBack.action',
  },
  ideas: {
    heading: 'ideas.heading',
    sub: 'ideas.sub',
    name: (trigger: TriggerType) => `ideas.trigger.${trigger}.name`,
    why: (trigger: TriggerType) => `ideas.trigger.${trigger}.why`,
  },
  gettingStarted: {
    title: 'gettingStarted.title',
    count: 'gettingStarted.count',
    tour: 'gettingStarted.tour',
    hide: 'gettingStarted.hide',
    hidden: 'gettingStarted.hidden',
    doneLabel: 'gettingStarted.doneLabel',
    step: (
      step: 'connect' | 'live' | 'inbox' | 'invite',
      part: 'title' | 'done' | 'todo',
    ) => `gettingStarted.step.${step}.${part}`,
  },
  trigger: {
    where: (type: TriggerType) => `trigger.${type}.where`,
    /** A comment automation on one post: "Comments on your post" / "…reel". */
    whereYourPost: 'trigger.comment.whereYourPost',
    whereYourReel: 'trigger.comment.whereYourReel',
    /** A comment automation on the next post, before it is posted (bug 20). */
    whereNextPost: 'trigger.comment.whereNextPost',
    /** A comment automation on the posts of a date range: `{{start}}`–`{{end}}` (bug 20). */
    whereDateRange: 'trigger.comment.whereDateRange',
    /** A date-range comment automation whose dates are not set yet (bug 20). */
    whereDates: 'trigger.comment.whereDates',
    caption: (type: TriggerType) => `trigger.${type}.caption`,
  },
} as const;

/** Stable selectors for tests and E2E. */
export const AUTOMATIONS_TEST_IDS = {
  page: 'automations-page',
  resumeAccount: 'automations-resume-account',
  new: 'automations-new',
  search: 'automations-search',
  statusFilter: 'automations-status-filter',
  statusClear: 'automations-status-clear',
  statusOption: (value: string) => `automations-status-${value}`,
  healthFilter: 'automations-health-filter',
  sort: 'automations-sort',
  list: 'automations-list',
  loadMore: 'automations-load-more',
  row: (id: string) => `automations-row-${id}`,
  rowPicture: (id: string) => `automations-row-picture-${id}`,
  rowPicturePreview: (id: string) => `automations-row-picture-preview-${id}`,
  rowPlayer: (id: string) => `automations-row-player-${id}`,
  rowMenu: 'automations-row-menu',
  rowToggle: 'automations-row-toggle',
  rowDuplicate: 'automations-row-duplicate',
  rowAnswerMissed: 'automations-row-answer-missed',
  answerMissedDays: 'automations-answer-missed-days',
  answerMissedDay: (day: number) => `automations-answer-missed-days-${day}`,
  rowDelete: 'automations-row-delete',
  swipeToggle: 'automations-swipe-toggle',
  swipeDelete: 'automations-swipe-delete',
  pauseKeep: 'automations-pause-keep',
  problems: 'automations-banner-problems',
  problemsHide: 'automations-banner-problems-hide',
  businessReconnect: 'automations-banner-business-reconnect',
  problemFix: (id: string) => `automations-problem-fix-${id}`,
  problemAskAdmin: (id: string) => `automations-problem-ask-admin-${id}`,
  skeleton: 'automations-skeleton',
  empty: 'automations-empty',
  emptyNew: 'automations-empty-new',
  showAll: 'automations-show-all',
  showNotAnswering: 'automations-show-not-answering',
  connect: 'automations-connect',
  retry: 'automations-retry',
  ideas: 'automations-ideas',
  idea: (trigger: string) => `automations-idea-${trigger}`,
  gettingStarted: 'automations-getting-started',
  gettingStartedTour: 'automations-getting-started-tour',
  gettingStartedHide: 'automations-getting-started-hide',
  gettingStartedStep: (step: string) => `automations-getting-started-${step}`,
} as const;

/**
 * The list's timings (KICKOFF §6, automations.md › Motion). A status change is locked for
 * 10s per automation (`lockSet`, H:7401 — magnozy-be refuses one inside 10s too:
 * `automation_recently_changed`); rows rise 40ms apart.
 */
export const AUTOMATIONS_TIMING_MS = {
  toggleLock: 10_000,
  rowStagger: 40,
} as const;

/**
 * How far back "Answer missed comments" may read (magnozy-be `days`, 1–7): Instagram lets a
 * business message a commenter for 7 days, so 7 is the most and the default.
 */
export const ANSWER_MISSED_DAYS = { min: 1, max: 7, default: 7 } as const;
