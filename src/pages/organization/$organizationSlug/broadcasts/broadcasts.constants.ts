/**
 * The broadcasts' copy and selectors. Its namespace loads with the broadcasts
 * route; the editor (`create/`, `$broadcastId/edit/`) and the report
 * (`$broadcastId/`) read the same one. `'broadcasts'` joins
 * `I18N_NAMESPACES` when the route is registered.
 */
export const BROADCASTS_NS = 'broadcasts';

/** Key paths in the namespace's JSON (generated from `src/locales/en/`; keep in step). */
export const BROADCASTS_KEYS = {
  title: 'title',
  hero: {
    going: 'hero.going',
    goingNone: 'hero.goingNone',
    goingRest: 'hero.goingRest',
    reached: 'hero.reached',
    reachedRest: 'hero.reachedRest',
    sub: 'hero.sub',
    subNoHandle: 'hero.subNoHandle',
  },
  viewer: 'viewer',
  viewerNoEdit: 'viewerNoEdit',
  paused: {
    notice: 'paused.notice',
    noticeViewer: 'paused.noticeViewer',
    confirm: 'paused.confirm',
  },
  hold: {
    tooFast: 'hold.tooFast',
    tooFastDay: 'hold.tooFastDay',
    until: 'hold.until',
    untilDay: 'hold.untilDay',
    reconnect: 'hold.reconnect',
    accessOff: 'hold.accessOff',
    other: 'hold.other',
    action: 'hold.action',
    askAdmin: 'hold.askAdmin',
  },
  new: 'new',
  search: 'search',
  clearSearch: 'clearSearch',
  filter: {
    label: 'filter.label',
    all: 'filter.all',
    draft: 'filter.draft',
    scheduled: 'filter.scheduled',
    sending: 'filter.sending',
    sent: 'filter.sent',
    cancelled: 'filter.cancelled',
    clear: 'filter.clear',
  },
  status: {
    draft: 'status.draft',
    scheduled: 'status.scheduled',
    sending: 'status.sending',
    on_hold: 'status.on_hold',
    waiting_for_chats: 'status.waiting_for_chats',
    done: 'status.done',
    cancelled: 'status.cancelled',
  },
  card: {
    to: 'card.to',
    wholeAudience: 'card.wholeAudience',
    tagged: 'card.tagged',
    segment: 'card.segment',
    someAudience: 'card.someAudience',
    noAudience: 'card.noAudience',
    notSent: 'card.notSent',
    goesOut: 'card.goesOut',
    waits: 'card.waits',
    started: 'card.started',
    sent: 'card.sent',
    cancelled: 'card.cancelled',
    progress: 'card.progress',
    stats: {
      sent: 'card.stats.sent',
      replied: 'card.stats.replied',
      tapped: 'card.stats.tapped',
    },
    open: 'card.open',
    edit: 'card.edit',
    delete: 'card.delete',
    cancel: 'card.cancel',
    report: 'card.report',
    duplicate: 'card.duplicate',
  },
  confirm: {
    cancelTitle: 'confirm.cancelTitle',
    cancelSending: 'confirm.cancelSending',
    cancelScheduled: 'confirm.cancelScheduled',
    keep: 'confirm.keep',
    cancelAction: 'confirm.cancelAction',
    deleteTitle: 'confirm.deleteTitle',
    deleteBody: 'confirm.deleteBody',
    dismiss: 'confirm.dismiss',
    deleteAction: 'confirm.deleteAction',
  },
  toast: {
    cancelled: 'toast.cancelled',
    deleted: 'toast.deleted',
    active: 'toast.active',
    missing: 'toast.missing',
    duplicated: 'toast.duplicated',
  },
  empty: {
    showAll: 'empty.showAll',
    title: 'empty.title',
    body: 'empty.body',
    statusTitle: 'empty.statusTitle',
    statusBody: 'empty.statusBody',
    searchTitle: 'empty.searchTitle',
    searchBody: 'empty.searchBody',
    noAccountTitle: 'empty.noAccountTitle',
    noAccountBody: 'empty.noAccountBody',
  },
  error: 'error',
  loadMore: 'loadMore',
  editor: {
    aria: 'editor.aria',
    close: 'editor.close',
    namePlaceholder: 'editor.namePlaceholder',
    nameLabel: 'editor.nameLabel',
    copyName: 'editor.copyName',
    edit: 'editor.edit',
    preview: 'editor.preview',
    mode: 'editor.mode',
    live: 'editor.live',
    dm: 'editor.dm',
    activeNow: 'editor.activeNow',
    today: 'editor.today',
    bubblePlaceholder: 'editor.bubblePlaceholder',
    composer: 'editor.composer',
    audience: {
      title: 'editor.audience.title',
      desc: 'editor.audience.desc',
      whole: 'editor.audience.whole',
      segment: 'editor.audience.segment',
      segmentHint: 'editor.audience.segmentHint',
      tags: 'editor.audience.tags',
      tagsHint: 'editor.audience.tagsHint',
      tagsLabel: 'editor.audience.tagsLabel',
      noTags: 'editor.audience.noTags',
      segmentsLabel: 'editor.audience.segmentsLabel',
      noSegments: 'editor.audience.noSegments',
      count: 'editor.audience.count',
      counting: 'editor.audience.counting',
      pickTag: 'editor.audience.pickTag',
      pickSegment: 'editor.audience.pickSegment',
      nobody: 'editor.audience.nobody',
      skip: 'editor.audience.skip',
      skipNone: 'editor.audience.skipNone',
      skipSome: 'editor.audience.skipSome',
      skipLeftOut: 'editor.audience.skipLeftOut',
      wholePeople: 'editor.audience.wholePeople',
      countRest: 'editor.audience.countRest',
    },
    messages: {
      title: 'editor.messages.title',
      badge: 'editor.messages.badge',
      note: 'editor.messages.note',
      label: 'editor.messages.label',
      text: 'editor.messages.text',
      placeholder: 'editor.messages.placeholder',
      tooLong: 'editor.messages.tooLong',
      remove: 'editor.messages.remove',
      wait: 'editor.messages.wait',
      waits: {
        minute: 'editor.messages.waits.minute',
        fiveMinutes: 'editor.messages.waits.fiveMinutes',
        hour: 'editor.messages.waits.hour',
        day: 'editor.messages.waits.day',
      },
      addText: 'editor.messages.addText',
      full: 'editor.messages.full',
      fullToast: 'editor.messages.fullToast',
      addLink: 'editor.messages.addLink',
      linkTitle: 'editor.messages.linkTitle',
      linkUrl: 'editor.messages.linkUrl',
      linkUrlPlaceholder: 'editor.messages.linkUrlPlaceholder',
      removeLink: 'editor.messages.removeLink',
      startWith: 'editor.messages.startWith',
      filled: 'editor.messages.filled',
      starters: {
        link: {
          title: 'editor.messages.starters.link.title',
          sub: 'editor.messages.starters.link.sub',
          first: 'editor.messages.starters.link.first',
          second: 'editor.messages.starters.link.second',
        },
        freebie: {
          title: 'editor.messages.starters.freebie.title',
          sub: 'editor.messages.starters.freebie.sub',
          first: 'editor.messages.starters.freebie.first',
          second: 'editor.messages.starters.freebie.second',
        },
        ask: {
          title: 'editor.messages.starters.ask.title',
          sub: 'editor.messages.starters.ask.sub',
          first: 'editor.messages.starters.ask.first',
          second: 'editor.messages.starters.ask.second',
        },
      },
      tools: {
        label: 'editor.messages.tools.label',
        image: 'editor.messages.tools.image',
        removeImage: 'editor.messages.tools.removeImage',
        imageType: 'editor.messages.tools.imageType',
        imageSize: 'editor.messages.tools.imageSize',
        link: 'editor.messages.tools.link',
        snippets: 'editor.messages.tools.snippets',
        ai: 'editor.messages.tools.ai',
      },
      picture: 'editor.messages.picture',
      snippetsLabel: 'editor.messages.snippetsLabel',
      more: 'editor.messages.more',
      fewer: 'editor.messages.fewer',
      aiWriting: 'editor.messages.aiWriting',
      aiDone: 'editor.messages.aiDone',
      addNumbered: 'editor.messages.addNumbered',
      snippets: {
        freebie: {
          label: 'editor.messages.snippets.freebie.label',
          text: 'editor.messages.snippets.freebie.text',
        },
        guide: {
          label: 'editor.messages.snippets.guide.label',
          text: 'editor.messages.snippets.guide.text',
        },
        discount: {
          label: 'editor.messages.snippets.discount.label',
          text: 'editor.messages.snippets.discount.text',
        },
        waitlist: {
          label: 'editor.messages.snippets.waitlist.label',
          text: 'editor.messages.snippets.waitlist.text',
        },
        welcome: {
          label: 'editor.messages.snippets.welcome.label',
          text: 'editor.messages.snippets.welcome.text',
        },
        pricing: {
          label: 'editor.messages.snippets.pricing.label',
          text: 'editor.messages.snippets.pricing.text',
        },
        booking: {
          label: 'editor.messages.snippets.booking.label',
          text: 'editor.messages.snippets.booking.text',
        },
        newsletter: {
          label: 'editor.messages.snippets.newsletter.label',
          text: 'editor.messages.snippets.newsletter.text',
        },
        course: {
          label: 'editor.messages.snippets.course.label',
          text: 'editor.messages.snippets.course.text',
        },
        portfolio: {
          label: 'editor.messages.snippets.portfolio.label',
          text: 'editor.messages.snippets.portfolio.text',
        },
        restock: {
          label: 'editor.messages.snippets.restock.label',
          text: 'editor.messages.snippets.restock.text',
        },
        giveaway: {
          label: 'editor.messages.snippets.giveaway.label',
          text: 'editor.messages.snippets.giveaway.text',
        },
        getEmail: {
          label: 'editor.messages.snippets.getEmail.label',
          text: 'editor.messages.snippets.getEmail.text',
        },
        thankYou: {
          label: 'editor.messages.snippets.thankYou.label',
          text: 'editor.messages.snippets.thankYou.text',
        },
        support: {
          label: 'editor.messages.snippets.support.label',
          text: 'editor.messages.snippets.support.text',
        },
        event: {
          label: 'editor.messages.snippets.event.label',
          text: 'editor.messages.snippets.event.text',
        },
      },
    },
    timing: {
      title: 'editor.timing.title',
      desc: 'editor.timing.desc',
      now: 'editor.timing.now',
      nowHint: 'editor.timing.nowHint',
      scheduled: 'editor.timing.scheduled',
      scheduledHint: 'editor.timing.scheduledHint',
      open: 'editor.timing.open',
      openHint: 'editor.timing.openHint',
      date: 'editor.timing.date',
      time: 'editor.timing.time',
      days: 'editor.timing.days',
      day: 'editor.timing.day',
    },
    summary: {
      title: 'editor.summary.title',
      from: 'editor.summary.from',
      to: 'editor.summary.to',
      messages: 'editor.summary.messages',
      when: 'editor.summary.when',
      toWhole: 'editor.summary.toWhole',
      toTags: 'editor.summary.toTags',
      toNoTags: 'editor.summary.toNoTags',
      toSegment: 'editor.summary.toSegment',
      toNoSegment: 'editor.summary.toNoSegment',
      toSaved: 'editor.summary.toSaved',
      people: 'editor.summary.people',
      peopleUnknown: 'editor.summary.peopleUnknown',
      messageCount: 'editor.summary.messageCount',
      whenNow: 'editor.summary.whenNow',
      whenPick: 'editor.summary.whenPick',
      whenOpen: 'editor.summary.whenOpen',
      outside: 'editor.summary.outside',
      allInside: 'editor.summary.allInside',
      openNote: 'editor.summary.openNote',
      recent: 'editor.summary.recent',
      noAutomation: 'editor.summary.noAutomation',
      inAutomation: 'editor.summary.inAutomation',
      inAutomationKept: 'editor.summary.inAutomationKept',
    },
    footer: {
      saveDraft: 'editor.footer.saveDraft',
      sendNow: 'editor.footer.sendNow',
      schedule: 'editor.footer.schedule',
      hintScheduled: 'editor.footer.hintScheduled',
      hintStarted: 'editor.footer.hintStarted',
      hintStartedCounting: 'editor.footer.hintStartedCounting',
      hintCancelled: 'editor.footer.hintCancelled',
      hintScheduledMeanwhile: 'editor.footer.hintScheduledMeanwhile',
      hintUnanswered: 'editor.footer.hintUnanswered',
      hintDraft: 'editor.footer.hintDraft',
      hintDraftUnknown: 'editor.footer.hintDraftUnknown',
      hintUnnamed: 'editor.footer.hintUnnamed',
      missing: 'editor.footer.missing',
      parts: {
        name: 'editor.footer.parts.name',
        audience: 'editor.footer.parts.audience',
        message: 'editor.footer.parts.message',
        when: 'editor.footer.parts.when',
      },
    },
    errors: {
      name: 'editor.errors.name',
      tags: 'editor.errors.tags',
      segment: 'editor.errors.segment',
      message: 'editor.errors.message',
      tooMany: 'editor.errors.tooMany',
      tooLong: 'editor.errors.tooLong',
      link: 'editor.errors.link',
      when: 'editor.errors.when',
      past: 'editor.errors.past',
      tooFar: 'editor.errors.tooFar',
    },
    confirm: {
      sendTitle: 'editor.confirm.sendTitle',
      sendBody: 'editor.confirm.sendBody',
      sendNobody: 'editor.confirm.sendNobody',
      sendOutside: 'editor.confirm.sendOutside',
      skipped: 'editor.confirm.skipped',
      scheduleTitle: 'editor.confirm.scheduleTitle',
      scheduleBody: 'editor.confirm.scheduleBody',
      scheduleReach: 'editor.confirm.scheduleReach',
      scheduleOpenBody: 'editor.confirm.scheduleOpenBody',
      cancel: 'editor.confirm.cancel',
    },
    toast: {
      saved: 'editor.toast.saved',
      sending: 'editor.toast.sending',
      scheduled: 'editor.toast.scheduled',
      startedKept: 'editor.toast.startedKept',
      startedKeptCounting: 'editor.toast.startedKeptCounting',
      cancelledKept: 'editor.toast.cancelledKept',
      scheduledKept: 'editor.toast.scheduledKept',
    },
    loadError: 'editor.loadError',
  },
  report: {
    aria: 'report.aria',
    close: 'report.close',
    closeHint: 'report.closeHint',
    sentAgo: 'report.sentAgo',
    startedAgo: 'report.startedAgo',
    from: 'report.from',
    progress: 'report.progress',
    progressOnHold: 'report.progressOnHold',
    funnel: 'report.funnel',
    tiles: {
      matched: 'report.tiles.matched',
      sent: 'report.tiles.sent',
      skipped: 'report.tiles.skipped',
      failed: 'report.tiles.failed',
      replied: 'report.tiles.replied',
      tapped: 'report.tiles.tapped',
    },
    subs: {
      matched: 'report.subs.matched',
      sent: 'report.subs.sent',
      unconfirmed: 'report.subs.unconfirmed',
      waiting: 'report.subs.waiting',
      skipped: 'report.subs.skipped',
      noneSkipped: 'report.subs.noneSkipped',
      failed: 'report.subs.failed',
      noneFailed: 'report.subs.noneFailed',
      ofSent: 'report.subs.ofSent',
      none: 'report.subs.none',
    },
    recipients: 'report.recipients',
    filterLabel: 'report.filterLabel',
    filterMenu: 'report.filterMenu',
    clearFilter: 'report.clearFilter',
    filters: {
      all: 'report.filters.all',
      sent: 'report.filters.sent',
      replied: 'report.filters.replied',
      tapped: 'report.filters.tapped',
      skipped: 'report.filters.skipped',
      failed: 'report.filters.failed',
    },
    outcomes: {
      waiting: 'report.outcomes.waiting',
      delivered: 'report.outcomes.delivered',
      replied: 'report.outcomes.replied',
      tapped: 'report.outcomes.tapped',
      skipped: 'report.outcomes.skipped',
      failed: 'report.outcomes.failed',
      queue: 'report.outcomes.queue',
    },
    reasons: {
      recent_broadcast: 'report.reasons.recent_broadcast',
      owner_chat: 'report.reasons.owner_chat',
      window_closed: 'report.reasons.window_closed',
      opted_out: 'report.reasons.opted_out',
      contact_excluded: 'report.reasons.contact_excluded',
      broadcast_cancelled: 'report.reasons.broadcast_cancelled',
      plan_feature_off: 'report.reasons.plan_feature_off',
      contact_deleted: 'report.reasons.contact_deleted',
      in_automation: 'report.reasons.in_automation',
      already_received: 'report.reasons.already_received',
      unknown: 'report.reasons.unknown',
    },
    openChat: 'report.openChat',
    openChatWith: 'report.openChatWith',
    emptyFilter: 'report.emptyFilter',
    noRecipients: 'report.noRecipients',
    recipientsError: 'report.recipientsError',
    error: 'report.error',
  },
} as const;

/** Stable selectors for tests and E2E (reader C §3.8). */
export const BROADCASTS_TEST_IDS = {
  page: 'broadcasts-page',
  hero: 'broadcasts-hero',
  viewer: 'broadcasts-viewer',
  paused: 'broadcasts-paused',
  toolbar: 'broadcasts-toolbar',
  filter: 'broadcasts-filter',
  search: 'broadcasts-search',
  clearSearch: 'broadcasts-search-clear',
  clearFilter: 'broadcasts-filter-clear',
  create: 'broadcasts-create',
  list: 'broadcasts-list',
  loadMore: 'broadcasts-load-more',
  emptyCreate: 'broadcasts-empty-create',
  emptyShowAll: 'broadcasts-empty-show-all',
  cancelDialog: 'broadcasts-cancel-dialog',
  deleteDialog: 'broadcasts-delete-dialog',
  editorName: 'broadcast-editor-name',
  editorClose: 'broadcast-editor-close',
  editorMode: 'broadcast-editor-mode',
  editorPreview: 'broadcast-editor-preview',
  savedPicture: 'broadcast-saved-picture',
  savedPicturePlaceholder: 'broadcast-saved-picture-placeholder',
  audienceCount: 'broadcast-editor-audience-count',
  skipInAutomation: 'broadcast-editor-skip',
  addMessage: 'broadcast-editor-add-message',
  date: 'broadcast-editor-date',
  time: 'broadcast-editor-time',
  days: 'broadcast-editor-days',
  hint: 'broadcast-editor-hint',
  hold: 'broadcasts-hold',
  holdReconnect: 'broadcasts-hold-reconnect',
  saveDraft: 'broadcast-editor-save-draft',
  submit: 'broadcast-editor-submit',
  sendDialog: 'broadcast-editor-send-dialog',
  reportClose: 'broadcast-report-close',
  reportProgress: 'broadcast-report-progress',
  reportFunnel: 'broadcast-report-funnel',
  recipientFilter: 'broadcast-report-filter',
  recipientFilterClear: 'broadcast-report-filter-clear',
  recipients: 'broadcast-report-recipients',
} as const;

/** One choice card in the editor (`audience-whole`, `timing-now`, …). */
export function editorChoiceTestId(group: string, value: string): string {
  return `broadcast-editor-${group}-${value}`;
}

/** One tag chip or segment row in the audience step. */
export function editorAudienceItemTestId(kind: 'tag' | 'segment', value: string): string {
  return `broadcast-editor-${kind}-${value}`;
}

/** A message's field (`text`, `remove`, `wait`, `add-link`) by its place. */
export function editorMessageTestId(part: string, index: number): string {
  return `broadcast-editor-message-${part}-${String(index)}`;
}

/** A link button's field (`title`, `url`, `remove`) by message and button place. */
export function editorLinkTestId(part: string, message: number, link: number): string {
  return `broadcast-editor-link-${part}-${String(message)}-${String(link)}`;
}

/** One broadcast's card. */
export function broadcastCardTestId(broadcastId: string): string {
  return `broadcast-card-${broadcastId}`;
}

/** One card's action (`edit`, `delete`, `cancel`, `report`). */
export function broadcastActionTestId(action: string, broadcastId: string): string {
  return `broadcast-${action}-${broadcastId}`;
}

/** One status option in the filter menu. */
export function broadcastFilterTestId(status: string): string {
  return `broadcasts-filter-${status}`;
}

/** One funnel tile. */
export function reportTileTestId(tile: string): string {
  return `broadcast-report-tile-${tile}`;
}

/** One recipient filter option (menu item or phone chip). */
export function recipientFilterTestId(filter: string): string {
  return `broadcast-report-filter-${filter}`;
}

/** One recipient's Open chat. */
export function recipientChatTestId(recipientId: string): string {
  return `broadcast-report-chat-${recipientId}`;
}
