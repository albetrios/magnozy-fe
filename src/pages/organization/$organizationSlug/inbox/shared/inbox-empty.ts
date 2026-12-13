import type { TFunction } from 'i18next';

import { INBOX_KEYS } from '../inbox.constants.ts';

/**
 * The empty inbox's right-pane body: names the connected account ("…once
 * people message @handle") when it is known, else the generic "your account".
 */
export function noneBody(t: TFunction<'inbox'>, handle: string | null): string {
  return handle
    ? t(INBOX_KEYS.empty.noneBodyHandle, { handle })
    : t(INBOX_KEYS.empty.noneBody);
}

/**
 * The empty list's body (prototype: "When someone messages @handle, the chat
 * shows up here."), else the generic "your account" copy.
 */
export function listNoneBody(t: TFunction<'inbox'>, handle: string | null): string {
  return handle
    ? t(INBOX_KEYS.empty.listBodyHandle, { handle })
    : t(INBOX_KEYS.empty.listBody);
}
