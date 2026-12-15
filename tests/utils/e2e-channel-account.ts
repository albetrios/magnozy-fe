import { randomInt } from 'node:crypto';

import pg from 'pg';

import { requireDatabaseUrl } from './e2e-session.ts';

/**
 * A connected Instagram account for an E2E workspace, written straight into magnozy-be's
 * Postgres — the shape magnozy-be's own demo seeders leave (`channel-connection`,
 * `channel-account` and `instagram-account` bulk seeds): a `connected` Meta connection with the
 * three required permissions, a `connected` channel account through it, and its Instagram
 * extension.
 *
 * Connecting for real needs Meta's login, which no E2E run has; every screen past the connect
 * step (automations, the builder, go live) works on the account rows alone. Ids are digits
 * behind an `8` (never a real Instagram id), random per call so parallel workers never clash.
 */
export interface SeededInstagramAccount {
  /** `cha_…` — the channel account's public id, as the API returns it. */
  id: string;
  /** `@handle` the shell shows. */
  handle: string;
}

const PUBLIC_ID_ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';

function publicId(prefix: string): string {
  let body = '';
  for (let index = 0; index < 21; index += 1) {
    body += PUBLIC_ID_ALPHABET[randomInt(PUBLIC_ID_ALPHABET.length)];
  }
  return `${prefix}_${body}`;
}

function fakeMetaId(): string {
  let digits = '8';
  for (let index = 0; index < 15; index += 1) digits += String(randomInt(10));
  return digits;
}

const META_REQUIRED_PERMISSIONS = [
  'instagram_basic',
  'instagram_manage_messages',
  'instagram_manage_comments',
];

/** Seeds a connected Instagram account on the workspace with this slug. */
export async function seedInstagramAccount(
  organizationSlug: string,
): Promise<SeededInstagramAccount> {
  const client = new pg.Client({ connectionString: requireDatabaseUrl() });
  await client.connect();
  try {
    const organization = await client.query<{ id: string; owner: string | null }>(
      `SELECT o.id,
              (SELECT m.user_id FROM tenancy.memberships m
                WHERE m.organization_id = o.id ORDER BY m.id LIMIT 1) AS owner
         FROM tenancy.organizations o WHERE o.slug = $1`,
      [organizationSlug],
    );
    const row = organization.rows[0];
    if (!row) throw new Error(`no organization with slug ${organizationSlug}`);

    const providerId = fakeMetaId();
    const handle = `e2e_${providerId.slice(-6)}`;
    await client.query('BEGIN');
    const connection = await client.query<{ id: string }>(
      `INSERT INTO app.channel_connections
         (public_id, organization_id, provider, client_business_id, config_id, scopes,
          connected_by_user_id, last_checked_at)
       VALUES ($1, $2, 'meta', $3, '1000000000000001', $4, $5, now())
       RETURNING id`,
      [publicId('chc'), row.id, fakeMetaId(), META_REQUIRED_PERMISSIONS, row.owner],
    );
    const accountPublicId = publicId('cha');
    const account = await client.query<{ id: string }>(
      `INSERT INTO app.channel_accounts
         (public_id, organization_id, channel, channel_connection_id, provider_account_id,
          display_name, connected_by_user_id)
       VALUES ($1, $2, 'instagram', $3, $4, $5, $6)
       RETURNING id`,
      [
        accountPublicId,
        row.id,
        connection.rows[0]?.id,
        providerId,
        `@${handle}`,
        row.owner,
      ],
    );
    await client.query(
      `INSERT INTO app.instagram_accounts
         (organization_id, channel_account_id, instagram_user_id, username, account_type,
          message_access, webhook_subscribed_at, profile_synced_at)
       VALUES ($1, $2, $3, $4, 'business', 'on', now(), now())`,
      [row.id, account.rows[0]?.id, providerId, handle],
    );
    await client.query('COMMIT');
    return { id: accountPublicId, handle: `@${handle}` };
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw error;
  } finally {
    await client.end().catch(() => undefined);
  }
}
