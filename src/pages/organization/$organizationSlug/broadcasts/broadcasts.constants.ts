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
    reached: 'hero.reached',
    sub: 'hero.sub',
    subNoHandle: 'hero.subNoHandle',
  },
  viewer: 'viewer',
  viewerNoEdit: 'viewerNoEdit',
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
  },
  status: {
    draft: 'status.draft',
    scheduled: 'status.scheduled',
    sending: 'status.sending',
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
  },
  empty: {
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
} as const;

/** Stable selectors for tests and E2E (reader C §3.8). */
export const BROADCASTS_TEST_IDS = {
  page: 'broadcasts-page',
  hero: 'broadcasts-hero',
  viewer: 'broadcasts-viewer',
  toolbar: 'broadcasts-toolbar',
  filter: 'broadcasts-filter',
  search: 'broadcasts-search',
  clearSearch: 'broadcasts-search-clear',
  create: 'broadcasts-create',
  list: 'broadcasts-list',
  loadMore: 'broadcasts-load-more',
  emptyCreate: 'broadcasts-empty-create',
  cancelDialog: 'broadcasts-cancel-dialog',
  deleteDialog: 'broadcasts-delete-dialog',
} as const;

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
