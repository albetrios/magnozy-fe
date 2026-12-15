import { randomInt } from 'node:crypto';

import { expect } from '@playwright/test';
import pg from 'pg';

import { requireDatabaseUrl } from './e2e-session.ts';

/*
 * magnozy-be offers every notification kind by email only (`NOTIFICATION_KINDS`, all
 * `EMAIL_ONLY_CHANNELS`, IN_APP off by default): a decline, a role change or a removal mails the
 * person and writes no inbox item. So the in-app notification center is exercised on rows written
 * the way magnozy-be's own notification seed writes them, and the events themselves are checked in
 * the mail outbox.
 */

const PUBLIC_ID_ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';

function notificationPublicId(): string {
  let body = '';
  for (let index = 0; index < 21; index += 1) {
    body += PUBLIC_ID_ALPHABET[randomInt(PUBLIC_ID_ALPHABET.length)];
  }
  return `ntf_${body}`;
}

/** One unread inbox item for `email` in the organization `slug`. Returns its public id. */
export async function seedUnreadNotification(
  email: string,
  slug: string,
  item: { title: string; message: string },
): Promise<string> {
  const client = new pg.Client({ connectionString: requireDatabaseUrl() });
  await client.connect();
  try {
    const publicId = notificationPublicId();
    const inserted = await client.query(
      `INSERT INTO notify.notifications (public_id, user_id, organization_id, type, title, message)
       SELECT $1, member.id, organization.id, 'membership.invite_declined', $2, $3
       FROM auth.users AS member, tenancy.organizations AS organization
       WHERE lower(member.email) = lower($4) AND organization.slug = $5`,
      [publicId, item.title, item.message, email, slug],
    );
    expect(inserted.rowCount, `no user ${email} or organization ${slug}`).toBe(1);
    return publicId;
  } finally {
    await client.end();
  }
}

/** Waits for an email to `address` whose subject is `subject` (magnozy-be's mail outbox). */
export async function expectMailTo(address: string, subject: string): Promise<void> {
  const client = new pg.Client({ connectionString: requireDatabaseUrl() });
  await client.connect();
  try {
    await expect
      .poll(
        async () => {
          const found = await client.query(
            `SELECT 1 FROM auth.mail_outbox
             WHERE to_addresses ? $1 AND subject = $2`,
            [address.toLowerCase(), subject],
          );
          return found.rowCount;
        },
        { timeout: 15_000, message: `"${subject}" mailed to ${address}` },
      )
      .toBeGreaterThan(0);
  } finally {
    await client.end();
  }
}
