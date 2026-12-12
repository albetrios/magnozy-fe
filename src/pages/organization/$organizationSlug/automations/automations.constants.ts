import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';

import type {
  DisplayStatus,
  ProblemKind,
  TriggerType,
} from './shared/automation-contracts.ts';

/** The automations family's copy: its own namespace, loaded with the list route. */
export const AUTOMATIONS_NS = I18N_NAMESPACES.automations;

/** Key paths in `automations.json`. */
export const AUTOMATIONS_KEYS = {
  title: 'title',
  hero: {
    live: 'hero.live',
    lineAnswering: 'hero.lineAnswering',
    noneLive: 'hero.noneLive',
    lineNoneLive: 'hero.lineNoneLive',
    runs: 'hero.runs',
    lineRuns: 'hero.lineRuns',
    sub: 'hero.sub',
  },
  rail: {
    statusAria: 'rail.statusAria',
    statusMenu: 'rail.statusMenu',
    status: (value: DisplayStatus | 'all') => `rail.status.${value}`,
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
    anything: 'row.anything',
    theirWords: 'row.theirWords',
    sends: 'row.sends',
    sendsBody: 'row.sendsBody',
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
    stoppedWhy: 'row.stoppedWhy',
  },
  status: (value: DisplayStatus) => `status.${value}`,
  menu: {
    goLive: 'menu.goLive',
    resume: 'menu.resume',
    pause: 'menu.pause',
    duplicate: 'menu.duplicate',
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
    locked: 'toast.locked',
    viewer: 'toast.viewer',
    problemsHidden: 'toast.problemsHidden',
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
  },
  list: {
    loading: 'list.loading',
    error: 'list.error',
    noAccountTitle: 'list.noAccount.title',
    noAccountBody: 'list.noAccount.body',
    noAccountCta: 'list.noAccount.cta',
  },
  empty: {
    freshTitle: 'empty.fresh.title',
    freshBody: 'empty.fresh.body',
    filtered: (reason: 'search' | 'live' | 'paused' | 'draft' | 'stopped' | 'health') =>
      `empty.filtered.${reason}`,
    filteredBody: 'empty.filtered.body',
    showAll: 'empty.filtered.showAll',
  },
  trigger: {
    where: (type: TriggerType) => `trigger.${type}.where`,
    caption: (type: TriggerType) => `trigger.${type}.caption`,
  },
} as const;

/** Stable selectors for tests and E2E. */
export const AUTOMATIONS_TEST_IDS = {
  page: 'automations-page',
  new: 'automations-new',
  search: 'automations-search',
  statusFilter: 'automations-status-filter',
  statusClear: 'automations-status-clear',
  statusOption: (value: string) => `automations-status-${value}`,
  healthFilter: 'automations-health-filter',
  sort: 'automations-sort',
  list: 'automations-list',
  row: (id: string) => `automations-row-${id}`,
  rowMenu: 'automations-row-menu',
  rowToggle: 'automations-row-toggle',
  rowDuplicate: 'automations-row-duplicate',
  rowDelete: 'automations-row-delete',
  swipeToggle: 'automations-swipe-toggle',
  swipeDelete: 'automations-swipe-delete',
  pauseKeep: 'automations-pause-keep',
  problems: 'automations-banner-problems',
  problemsHide: 'automations-banner-problems-hide',
  problemFix: (id: string) => `automations-problem-fix-${id}`,
  skeleton: 'automations-skeleton',
  empty: 'automations-empty',
  emptyNew: 'automations-empty-new',
  showAll: 'automations-show-all',
  connect: 'automations-connect',
  retry: 'automations-retry',
} as const;

/**
 * The list's timings (KICKOFF §6, automations.md › Motion). A status change is locked for
 * 10s per automation (`lockSet`, H:7401 — meepzo-be refuses one inside 10s too:
 * `automation_recently_changed`); rows rise 40ms apart.
 */
export const AUTOMATIONS_TIMING_MS = {
  toggleLock: 10_000,
  rowStagger: 40,
} as const;
