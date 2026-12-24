/** Test ids owned by the contact drawer (reader C §3.7). */
export const CONTACT_TEST_IDS = {
  page: 'contact-drawer',
  note: 'contact-note',
  noteChanged: 'contact-note-changed',
  tagInput: 'contact-tag-input',
  tagAdd: 'contact-tag-add',
  copyEmail: 'contact-copy-email',
  copyPhone: 'contact-copy-phone',
  paused: 'contact-paused',
  openChat: 'contact-open-chat',
  delete: 'contact-delete',
  newProperty: 'contact-new-property',
} as const;

/** One tag's remove ×. */
export function contactTagRemoveTestId(tag: string): string {
  return `contact-tag-remove-${tag}`;
}

/** One custom property's field. */
export function contactPropertyTestId(key: string): string {
  return `contact-property-${key}`;
}

/** How long the note rests before it saves (autosave, contact-detail.md › Forms 4). */
export const NOTE_SAVE_DELAY_MS = 600;
