import { z } from 'zod';

import type { ApiData } from '@/core/http/api.ts';
import { wireSchema } from '@/core/http/wire-schema.ts';

type ApiChannelAccount = NonNullable<
  ApiData<'/app/social/channel-accounts', 'get'>
>[number];

/**
 * One row of `GET /app/social/channel-accounts` (magnozy-be `ChannelAccountSummaryOutput`,
 * channel-account.types.ts). The route lists the accounts that are not revoked, oldest first.
 * Checked against the OpenAPI types at compile time (`wireSchema`).
 */
export const channelAccountWire = wireSchema<ApiChannelAccount>()(
  z.object({
    id: z.string(),
    display_name: z.string(),
    connection_status: z.enum(['connected', 'error', 'revoked']),
    channel_connection_id: z.string(),
    profile_picture_url: z.string().nullable(),
    is_paused: z.boolean().optional(),
    /** The Instagram part; `null` on an account of another channel. */
    instagram: z
      .object({ followers_count: z.number().nullable().optional() })
      .nullable()
      .optional(),
  }),
);

/** A connected Instagram account, as the screens and the shell use it. */
export interface ChannelAccount {
  id: string;
  /** The account's name on Instagram (the handle the screens show, without `@`). */
  handle: string;
  status: 'connected' | 'error' | 'revoked';
  connectionId: string;
  pictureUrl: string | null;
  /** Paused in Settings: nothing sends from it (broadcasts included) until it is resumed. */
  isPaused: boolean;
  /** Its followers on Instagram; `null` when Instagram did not share the number. */
  followersCount?: number | null;
}

/** Maps a channel account row from magnozy-be to the UI shape, stripping the leading `@` from the handle. */
export function toChannelAccount(
  row: z.output<typeof channelAccountWire>,
): ChannelAccount {
  return {
    id: row.id,
    // magnozy-be stores an Instagram account's display name as `@username`; the screens hold
    // the bare handle and add the `@` themselves (`atHandle`).
    handle: row.display_name.replace(/^@/, ''),
    status: row.connection_status,
    connectionId: row.channel_connection_id,
    pictureUrl: row.profile_picture_url,
    isPaused: row.is_paused ?? false,
    followersCount: row.instagram?.followers_count ?? null,
  };
}

/** Instagram's sending stops that only a reconnect ends (magnozy-be `INSTAGRAM_SEND_STOP_REASONS`). */
export const RECONNECT_STOP_REASONS: readonly string[] = [
  'login_expired',
  'wrong_permission',
  'account_not_shared',
];

/** The account's handle as the screens print it (`@nora.studio`); `null` with no account. */
export function atHandle(account: Pick<ChannelAccount, 'handle'> | null): string | null {
  return account?.handle ? `@${account.handle}` : null;
}
