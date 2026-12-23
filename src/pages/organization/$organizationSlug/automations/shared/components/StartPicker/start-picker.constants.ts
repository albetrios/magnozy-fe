import type { Place } from '../../start-catalog.ts';

/** The picker's copy lives in the automations family namespace. */
export { AUTOMATIONS_NS } from '../../automations-i18n.ts';

/** Key paths of the picker in `automations.json › create`. */
export const START_PICKER_KEYS = {
  aria: 'create.aria',
  title: 'create.title',
  lead: 'create.lead',
  leadSwitch: 'create.leadSwitch',
  noAccount: 'create.noAccount',
  searchPlaceholder: 'create.searchPlaceholder',
  searchAria: 'create.searchAria',
  navAria: 'create.navAria',
  searchResults: 'create.searchResults',
  close: 'create.close',
  closeTip: 'create.closeTip',
  recipes: 'create.recipes',
  scratch: 'create.scratch',
  top: 'create.top',
  creatorPlan: 'create.creatorPlan',
  comingSoon: 'create.comingSoon',
  notReady: 'create.notReady',
  emptyTitle: 'create.emptyTitle',
  emptyBody: 'create.emptyBody',
  switched: 'create.switched',
  note: (place: 'collabs' | 'live' | 'ad') => `create.note.${place}`,
  placeTab: (place: Place) => `create.place.${place}.tab`,
  placeTitle: (place: Place) => `create.place.${place}.title`,
  placeDescription: (place: Place) => `create.place.${place}.description`,
  rowTitle: (id: string) => `create.row.${id}.title`,
  rowPath: (id: string) => `create.row.${id}.path`,
  rowShort: (id: string) => `create.row.${id}.short`,
} as const;

/** Stable selectors of the picker. */
export const START_PICKER_TEST_IDS = {
  sheet: 'new-automation-sheet',
  close: 'new-automation-close',
  search: 'new-automation-search',
  place: (place: Place) => `new-automation-place-${place}`,
  row: (id: string) => `new-automation-row-${id}`,
  empty: 'new-automation-empty',
} as const;

/** Rows rise 20ms apart after a 140ms wait (new-automation.md › Motion) — literal classes. */
export const ROW_RISE_DELAYS = [
  '[animation-delay:140ms]',
  '[animation-delay:160ms]',
  '[animation-delay:180ms]',
  '[animation-delay:200ms]',
  '[animation-delay:220ms]',
  '[animation-delay:240ms]',
  '[animation-delay:260ms]',
  '[animation-delay:280ms]',
  '[animation-delay:300ms]',
  '[animation-delay:320ms]',
  '[animation-delay:340ms]',
  '[animation-delay:360ms]',
  '[animation-delay:380ms]',
  '[animation-delay:400ms]',
  '[animation-delay:420ms]',
] as const;
