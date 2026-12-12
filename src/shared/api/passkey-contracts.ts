import { z } from 'zod';

/**
 * A registered WebAuthn passkey (FE-32). The credential itself never leaves the
 * authenticator; this is the server-side record the account can list and revoke.
 *
 * `name` is the owner's name for it (or the server's default from the browser
 * text); older rows may carry none, so a row falls back to whether the
 * credential syncs across devices, and when it was added.
 */
export const passkeySchema = z.object({
  /** Opaque `wac_`-prefixed public id — the one `DELETE …/credentials/{id}` accepts. */
  id: z.string(),
  /** The passkey's name; `null` when the server sent none. */
  name: z.string().nullable(),
  /**
   * `true` when the authenticator reports a multi-device (synced) credential —
   * a password-manager or platform passkey rather than one bound to a single key.
   */
  synced: z.boolean(),
  createdAt: z.string(),
  lastUsedAt: z.string().nullable(),
});

/** A registered passkey as the account security settings list it. */
export type Passkey = z.infer<typeof passkeySchema>;
