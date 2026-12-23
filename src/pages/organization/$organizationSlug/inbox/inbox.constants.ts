/**
 * The team inbox's copy and selectors. Its namespace loads with the inbox
 * route; the conversation pane (`$conversationId/`) reads the same one.
 * `'inbox'` joins `I18N_NAMESPACES` when the route is registered.
 */
export const INBOX_NS = 'inbox';

/** Key paths in the namespace's JSON (generated from `src/locales/en/`; keep in step). */
export const INBOX_KEYS = {
  title: 'title',
  toolbar: {
    label: 'toolbar.label',
    filterAria: 'toolbar.filterAria',
    filterMenu: 'toolbar.filterMenu',
    clearFilter: 'toolbar.clearFilter',
    searchLabel: 'toolbar.searchLabel',
    searchPlaceholder: 'toolbar.searchPlaceholder',
    clearSearch: 'toolbar.clearSearch',
  },
  filters: {
    all: 'filters.all',
    unassigned: 'filters.unassigned',
    mine: 'filters.mine',
    unread: 'filters.unread',
  },
  list: {
    label: 'list.label',
    you: 'list.you',
    teammate: 'list.teammate',
    instagramApp: 'list.instagramApp',
    unassigned: 'list.unassigned',
    unread: 'list.unread',
    loadMore: 'list.loadMore',
    loadError: 'list.loadError',
  },
  preview: {
    you: 'preview.you',
    teammate: 'preview.teammate',
    product: 'preview.product',
    voice: 'preview.voice',
    attachment: 'preview.attachment',
    nothing: 'preview.nothing',
    reacted: 'preview.reacted',
    reactedPlain: 'preview.reactedPlain',
  },
  empty: {
    noneTitle: 'empty.noneTitle',
    noneBody: 'empty.noneBody',
    noneBodyHandle: 'empty.noneBodyHandle',
    listTitle: 'empty.listTitle',
    listBody: 'empty.listBody',
    listBodyHandle: 'empty.listBodyHandle',
    filteredTitle: 'empty.filteredTitle',
    filteredBody: 'empty.filteredBody',
    showAll: 'empty.showAll',
    pickTitle: 'empty.pickTitle',
    pickBody: 'empty.pickBody',
  },
  thread: {
    windowClosed: 'thread.windowClosed',
    back: 'thread.back',
    threadAria: 'thread.threadAria',
    logAria: 'thread.logAria',
    assignedYou: 'thread.assignedYou',
    assignedTo: 'thread.assignedTo',
    assignedApp: 'thread.assignedApp',
    unassigned: 'thread.unassigned',
    viaAccount: 'thread.viaAccount',
    viewAudience: 'thread.viewAudience',
    take: 'thread.take',
    takeOver: 'thread.takeOver',
    release: 'thread.release',
    more: 'thread.more',
    menu: 'thread.menu',
    loadOlder: 'thread.loadOlder',
    newMessages: 'thread.newMessages',
    loadError: 'thread.loadError',
    notFound: 'thread.notFound',
    markUnread: 'thread.markUnread',
  },
  strip: {
    label: 'strip.label',
    notShared: 'strip.notShared',
    cameFrom: 'strip.cameFrom',
    cameFromFallback: 'strip.cameFromFallback',
  },
  message: {
    love: 'message.love',
    unlove: 'message.unlove',
    reactedBy: 'message.reactedBy',
    reactedByYou: 'message.reactedByYou',
    sentBy: 'message.sentBy',
    sentByTeam: 'message.sentByTeam',
    automation: 'message.automation',
    automationUnnamed: 'message.automationUnnamed',
    broadcast: 'message.broadcast',
    broadcastUnnamed: 'message.broadcastUnnamed',
    app: 'message.app',
    removed: 'message.removed',
    edited: 'message.edited',
    tapButton: 'message.tapButton',
    tapQuickReply: 'message.tapQuickReply',
    tapStarter: 'message.tapStarter',
    repliedToYou: 'message.repliedToYou',
    youReplied: 'message.youReplied',
    quotedMissing: 'message.quotedMissing',
    media: 'message.media',
    mediaOf: 'message.mediaOf',
    mediaGroup: 'message.mediaGroup',
    audio: 'message.audio',
    file: 'message.file',
    storyReply: 'message.storyReply',
    storyMention: 'message.storyMention',
    sharedPost: 'message.sharedPost',
    referral: 'message.referral',
    sending: 'message.sending',
    sent: 'message.sent',
    failed: 'message.failed',
    maybeSent: 'message.maybeSent',
    failure: {
      person: 'message.failure.person',
      elsewhere: 'message.failure.elsewhere',
      window: 'message.failure.window',
      limited: 'message.failure.limited',
      policy: 'message.failure.policy',
      account: 'message.failure.account',
      access: 'message.failure.access',
      busy: 'message.failure.busy',
      other: 'message.failure.other',
    },
    seen: 'message.seen',
    retry: 'message.retry',
    resendTitle: 'message.resendTitle',
    resendBody: 'message.resendBody',
    resendAccept: 'message.resendAccept',
  },
  composer: {
    placeholder: 'composer.placeholder',
    placeholderClosed: 'composer.placeholderClosed',
    send: 'composer.send',
    windowOpen: 'composer.windowOpen',
    windowTip: 'composer.windowTip',
    windowClosed: 'composer.windowClosed',
    viewer: 'composer.viewer',
    windowOpenLong: 'composer.windowOpenLong',
    windowOpenAd: 'composer.windowOpenAd',
    windowTipAd: 'composer.windowTipAd',
    today: 'composer.today',
    tomorrow: 'composer.tomorrow',
    roomLeft: 'composer.roomLeft',
    tooLong: 'composer.tooLong',
  },
  attach: {
    label: 'attach.label',
    tooltip: 'attach.tooltip',
    menu: 'attach.menu',
    media: 'attach.media',
    file: 'attach.file',
    wrongType: 'attach.wrongType',
    tooLarge: 'attach.tooLarge',
  },
  toast: {
    take: 'toast.take',
    release: 'toast.release',
    viewerTake: 'toast.viewerTake',
    empty: 'toast.empty',
    closed: 'toast.closed',
    sent: 'toast.sent',
    retrying: 'toast.retrying',
    stillNotSent: 'toast.stillNotSent',
    stillNotConfirmed: 'toast.stillNotConfirmed',
    markedUnread: 'toast.markedUnread',
  },
  swipe: {
    markRead: 'swipe.markRead',
  },
} as const;

/** Stable selectors for tests and E2E (reader C §3.5). */
export const INBOX_TEST_IDS = {
  page: 'inbox-page',
  toolbar: 'inbox-toolbar',
  filter: 'inbox-filter',
  clearFilter: 'inbox-filter-clear',
  search: 'inbox-search',
  clearSearch: 'inbox-search-clear',
  list: 'inbox-list',
  loadMore: 'inbox-load-more',
  emptyClear: 'inbox-empty-clear',
  windowClosed: 'inbox-window-closed',
  pickEmpty: 'inbox-pick-conversation',
  react: 'inbox-message-react',
  reaction: 'inbox-message-reaction',
  mediaGrid: 'inbox-message-media-grid',
  threadAccount: 'inbox-thread-account',
  reactionTheirs: 'inbox-message-reaction-theirs',
  reactionOurs: 'inbox-message-reaction-ours',
  noneEmpty: 'inbox-no-conversations',
  back: 'inbox-back',
  viewAudience: 'inbox-view-audience',
  take: 'inbox-take',
  release: 'inbox-release',
  more: 'inbox-more',
  markUnread: 'inbox-mark-unread',
  strip: 'inbox-contact-strip',
  attach: 'inbox-attach',
  attachMedia: 'inbox-attach-media',
  attachFile: 'inbox-attach-file',
  attachMediaInput: 'inbox-attach-media-input',
  attachFileInput: 'inbox-attach-file-input',
  log: 'inbox-log',
  loadOlder: 'inbox-load-older',
  newMessages: 'inbox-new-messages',
  mediaPreview: 'inbox-media-preview',
  sharedPostCaption: 'inbox-shared-post-caption',
  composer: 'inbox-composer',
  roomLeft: 'inbox-composer-room-left',
  roomLeftLive: 'inbox-composer-room-left-live',
  send: 'inbox-send',
  retry: 'inbox-retry',
  failureReason: 'inbox-message-failure',
  resendConfirm: 'inbox-resend-confirm',
  resendConfirmCancel: 'inbox-resend-confirm-cancel',
  resendConfirmAccept: 'inbox-resend-confirm-accept',
  resendConfirmQuote: 'inbox-resend-confirm-quote',
} as const;

/** Stable ids for the info toasts a member can ask for again and again: a repeat replaces, never stacks. */
export const INBOX_TOAST_IDS = {
  viewerTake: 'inbox-viewer-take',
  stillNotSent: 'inbox-still-not-sent',
  stillNotConfirmed: 'inbox-still-not-confirmed',
} as const;

/** A conversation row's test id. */
export function inboxConversationTestId(id: string): string {
  return `inbox-convo-${id}`;
}

/** The composer's tallest height (D37): 140px, then it scrolls. */
export const COMPOSER_MAX_HEIGHT_CLASS = 'max-h-35';

/** The composer shows the room left once this many UTF-8 bytes or fewer remain (fix-lane-three-and-five-edge-cases-2026-12-17-oqfe D8). */
export const COMPOSER_ROOM_LEFT_FROM_BYTES = 100;

/** At this many UTF-8 bytes left or fewer, the room-left line takes the warning tone (fix-lane-three-and-five-edge-cases-2026-12-17-oqfe D8). */
export const COMPOSER_ROOM_LOW_BYTES = 20;

/**
 * How long typing must pause before a screen reader hears the room left (ms) — near the limit
 * every keystroke changes it, and each change would queue an announcement.
 */
export const COMPOSER_ROOM_ANNOUNCE_MS = 1_000;

/**
 * How far from the bottom of the message log (px) the reader still counts as reading the
 * newest message, so a resize — the contact strip appearing, a picture loading — keeps it in
 * view (fix-lane-twelve-edge-cases-2026-12-22-jhbw D21).
 */
export const LOG_AT_BOTTOM_SLACK_PX = 16;
