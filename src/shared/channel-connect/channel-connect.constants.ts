import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';

/** The connect sheet's copy (`connect.json`, registered by the lead). */
export const CONNECT_NS = I18N_NAMESPACES.connect;

/** The provider magnozy-be connects Instagram through (`CHANNEL_CONNECTION_PROVIDERS`). */
export const CONNECT_PROVIDER = 'meta';

/** magnozy-be adds at most this many accounts per pick (`CHANNEL_ACCOUNT_PICK_MAX`). */
export const PICK_MAX = 10;

/**
 * Pacing (C-product §2.4 #6): the prototype's 1000 / 600ms OAuth simulations are replaced by
 * the real round trip; each account row stays at least 450ms, and onboarding moves on 1500ms
 * after Done.
 */
export const CONNECT_TIMING_MS = {
  perAccount: 450,
  onboardingAdvance: 1500,
} as const;

/** Stable selectors (C-product §3.4). */
export const CONNECT_TEST_IDS = {
  close: 'connect-close',
  start: 'connect-start',
  differentLogin: 'connect-different-login',
  account: (providerAccountId: string) => `connect-account-${providerAccountId}`,
  selectAll: 'connect-select-all',
  add: 'connect-add',
  back: 'connect-back',
  shareMore: 'connect-share-more',
  doneOpen: 'connect-done-open',
  doneAnother: 'connect-done-another',
  doneClose: 'connect-done-close',
  retry: 'connect-retry',
  errorBack: 'connect-error-back',
  stage: (stage: string) => `connect-stage-${stage}`,
} as const;

/** Copy keys in `connect.json`. */
export const CONNECT_KEYS = {
  aria: 'aria',
  close: 'close',
  /** Meta's answer opened in a browser that is not signed in to magnozy (connect-instagram.md:96). */
  otherBrowser: {
    title: 'otherBrowser.title',
    body: 'otherBrowser.body',
    signIn: 'otherBrowser.signIn',
    note: 'otherBrowser.note',
  },
  intro: {
    kicker: 'intro.kicker',
    title: 'intro.title',
    boxLine: 'intro.boxLine',
    cta: 'intro.cta',
    going: 'intro.going',
    differentLogin: 'intro.differentLogin',
    differentLoginToast: 'intro.differentLoginToast',
    note: 'intro.note',
    leadMore: 'intro.leadMore',
    boxTitleMore: 'intro.boxTitleMore',
    count: 'intro.count',
    titleFirst: 'intro.titleFirst',
    leadFirst: 'intro.leadFirst',
    boxTitleFirst: 'intro.boxTitleFirst',
    countNone: 'intro.countNone',
  },
  summary: {
    connectedTo: 'summary.connectedTo',
    connectedMeta: 'summary.connectedMeta',
    can: 'summary.can',
    row: (name: 'profile' | 'comments' | 'messages' | 'insights') =>
      `summary.row.${name}`,
  },
  grant: {
    kicker: 'grant.kicker',
    title: 'grant.title',
    body: 'grant.body',
    permission: 'grant.permission',
    looking: 'grant.looking',
  },
  choose: {
    kicker: 'choose.kicker',
    title: 'choose.title',
    countParts: {
      before: 'choose.countParts.before',
      shared: 'choose.countParts.shared',
      middle: 'choose.countParts.middle',
      ready: 'choose.countParts.ready',
      readyNone: 'choose.countParts.readyNone',
    },
    groupAria: 'choose.groupAria',
    help: 'choose.help',
    selectAll: 'choose.selectAll',
    selectNone: 'choose.selectNone',
    ready: 'choose.ready',
    here: 'choose.here',
    elsewhere: 'choose.elsewhere',
    over: 'choose.over',
    selected: 'choose.selected',
    none: 'choose.none',
    add: 'choose.add',
    addNone: 'choose.addNone',
    back: 'choose.back',
    shareMore: 'choose.shareMore',
    followers: 'choose.followers',
    type: (type: 'business' | 'creator' | 'personal') => `choose.type.${type}`,
    sharedLabel: 'choose.sharedLabel',
    emptyTitle: 'choose.emptyTitle',
    emptyBody: 'choose.emptyBody',
    emptyReasons: 'choose.emptyReasons',
    emptyFooter: 'choose.emptyFooter',
    nonewTitle: 'choose.nonewTitle',
    nonewBody: 'choose.nonewBody',
  },
  connecting: {
    kicker: 'connecting.kicker',
    title: 'connecting.title',
    titleOne: 'connecting.titleOne',
    titleMany: 'connecting.titleMany',
    row: 'connecting.row',
  },
  done: {
    titleOne: 'done.titleOne',
    titleMany: 'done.titleMany',
    titleReconnect: 'done.titleReconnect',
    titleReconnectBusiness: 'done.titleReconnectBusiness',
    subOne: 'done.subOne',
    subMany: 'done.subMany',
    subReconnect: 'done.subReconnect',
    connected: 'done.connected',
    notAdded: 'done.notAdded',
    reasonHere: 'done.reasonHere',
    reasonElsewhere: 'done.reasonElsewhere',
    reasonNotShared: 'done.reasonNotShared',
    build: 'done.build',
    startWith: 'done.startWith',
    another: 'done.another',
    open: 'done.open',
    close: 'done.close',
  },
  error: {
    fixTitle: 'error.fixTitle',
    retry: 'error.retry',
    retryAnother: 'error.retryAnother',
    back: 'error.back',
    note: 'error.note',
    part: (kind: string, part: 'kicker' | 'title' | 'body' | 'fix') =>
      `error.${kind}.${part}`,
    /** The variant's copy that names what Meta said: the permissions, business or workspace. */
    named: (kind: string, part: 'title' | 'body' | 'fix') => `error.${kind}.${part}Named`,
    permission: (id: string) => `error.permission.${id}`,
    permissionList: 'error.permission.list',
  },
} as const;
