import type { TFunction } from 'i18next';

import { INBOX_KEYS } from '../inbox.constants.ts';

/**
 * The empty inbox's body: names the connected account ("…once people message
 * @handle") when it is known, else the generic "your account" copy.
 */
export function noneBody(t: TFunction<'inbox'>, handle: string | null): string {
  return handle
    ? t(INBOX_KEYS.empty.noneBodyHandle, { handle })
    : t(INBOX_KEYS.empty.noneBody);
}
