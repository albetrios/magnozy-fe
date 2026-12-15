import { z } from 'zod';

import { API_BASE_PATH } from '@/core/config/constants.ts';
import { apiClient } from '@/core/http/fetch-client.ts';

const PREFS_API = `${API_BASE_PATH}/users/me/notification-preferences`;

/** The drop's eight email rows, in its order (H:7601). */
export const EMAIL_ROWS = [
  'stopped',
  'error',
  'contact',
  'team',
  'billing',
  'inbox',
  'broadcast',
  'weekly',
] as const;
/** One row of the email notifications panel. */
export type EmailRow = (typeof EMAIL_ROWS)[number];

/**
 * UI row → magnozy-be kinds (notification.constants.ts:144–231). "Automation stopped" and
 * "Automation error" are one kind, `automation_problem`, so the two switches move
 * together; "New message in inbox" also carries the reply-window-closing kind, which
 * the drop has no row for.
 */
export const ROW_KINDS: Record<EmailRow, readonly string[]> = {
  stopped: ['automation_problem'],
  error: ['automation_problem'],
  contact: ['contact_details_left'],
  team: ['team_change'],
  billing: ['billing'],
  inbox: ['instagram_conversation_new_message', 'instagram_conversation_window_closing'],
  broadcast: ['broadcast_or_past_comments_done'],
  weekly: ['weekly_summary'],
};

const EMAIL = 'EMAIL';

const channelWire = z.object({
  channel: z.string(),
  is_enabled: z.boolean(),
  is_locked: z.boolean().optional(),
});
const prefsWire = z.object({
  kinds: z.array(z.object({ kind: z.string(), channels: z.array(channelWire) })),
});

/** One kind's email channel. */
export interface EmailKindState {
  enabled: boolean;
  locked: boolean;
}
/**
 * Each notification kind's email switch state (enabled, locked), keyed by magnozy-be kind.
 */
export type EmailKinds = Record<string, EmailKindState>;

function fromWire(data: unknown): EmailKinds {
  const out: EmailKinds = {};
  for (const entry of prefsWire.parse(data).kinds) {
    const email = entry.channels.find((channel) => channel.channel === EMAIL);
    if (email)
      out[entry.kind] = { enabled: email.is_enabled, locked: email.is_locked ?? false };
  }
  return out;
}

/** A row reads on when any of its kinds sends email; locked when every kind is locked. */
export function rowState(kinds: EmailKinds, row: EmailRow): EmailKindState {
  const states = ROW_KINDS[row]
    .map((kind) => kinds[kind])
    .filter((state): state is EmailKindState => state !== undefined);
  return {
    enabled: states.some((state) => state.enabled),
    locked: states.length > 0 && states.every((state) => state.locked),
  };
}

/** The PUT items for one flipped row — every kind it covers, email only. */
export function rowItems(row: EmailRow, enabled: boolean) {
  return ROW_KINDS[row].map((kind) => ({ kind, channel: EMAIL, is_enabled: enabled }));
}

/** The kinds after flipping one row (the optimistic picture). */
export function applyRow(kinds: EmailKinds, row: EmailRow, enabled: boolean): EmailKinds {
  const next = { ...kinds };
  for (const kind of ROW_KINDS[row]) {
    const current = next[kind];
    if (current?.locked) continue;
    next[kind] = { enabled, locked: current?.locked ?? false };
  }
  return next;
}

/** `GET /users/me/notification-preferences` → each kind's email channel. */
export async function getEmailKinds(): Promise<EmailKinds> {
  const res = await apiClient.get<unknown>(PREFS_API);
  return fromWire(res.data);
}

/** `PUT` only the flipped row's items; answers the whole object. */
export async function saveEmailRow(row: EmailRow, enabled: boolean): Promise<EmailKinds> {
  const res = await apiClient.put<unknown>(PREFS_API, { kinds: rowItems(row, enabled) });
  return fromWire(res.data);
}
