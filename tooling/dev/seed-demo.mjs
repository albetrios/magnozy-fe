/**
 * `pnpm seed:demo` — a dev-only demo workspace, so the whole app works with realistic data and no
 * real Instagram connection.
 *
 * Writes straight into magnozy-be's LOCAL Postgres (the backend's own dev database) after magnozy-be's
 * `pnpm db:seed:full` and `BULK_PROFILE=demo BULK_ORGS=3 pnpm db:seed:bulk` have run. It takes the bulk
 * organization that has the stand-in Instagram account and makes it the demo workspace:
 *
 * 1. demo@example.com becomes its owner, an active Admin (every permission); it is renamed "Studio
 *    Collective", and its slug becomes `studio-collective` when no other organization holds that slug.
 * 2. The stand-in Instagram account looks healthy: connected, `@studio.collective`, a follower count,
 *    no stop, no open health problem, past the new-account limit.
 * 3. Inbox: 10 conversations (3–8 messages each, the last 7 days, some unread, one assigned to the
 *    demo user, one handed over to the Instagram app).
 * 4. Broadcasts: one sent (20 recipients: sent, replied, tapped, skipped, failed), one scheduled, one draft.
 * 5. Automations: two paused, run / follower / message counts on every live and paused one.
 * 6. Audience: 25 contacts with tags, custom property values, and two more saved segments.
 * 7. Members: the next two active members are named and given Admin and Editor.
 *
 * Idempotent: every row it creates has a fixed public id (`<prefix>_demoseed…`), every update is
 * guarded, and it all runs in one transaction — a second run changes nothing. It refuses a database
 * that is not on this machine.
 *
 * Usage: pnpm seed:demo   (DATABASE_URL, else E2E_DATABASE_URL, else the docker-compose default)
 */
import pg from 'pg';

import { isMain, parseCommandLine } from '../ci/script.mjs';

/** magnozy-be's docker-compose Postgres (container `magnozy-pg`). */
export const DEFAULT_DATABASE_URL = 'postgresql://magnozy:magnozy@localhost:5432/magnozy';

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1']);

export const DEMO_EMAIL = 'demo@example.com';
export const DEMO_NAME = 'Studio Collective';
export const DEMO_SLUG = 'studio-collective';
export const DEMO_HANDLE = 'studio.collective';

/**
 * The database URL to seed — from the environment, else the compose default — after checking that
 * it points at this machine. Throws on anything else: this script must never touch a shared database.
 *
 * @param {Record<string, string | undefined>} environment
 * @returns {string}
 */
export function resolveDatabaseUrl(environment) {
  const url =
    environment.DATABASE_URL || environment.E2E_DATABASE_URL || DEFAULT_DATABASE_URL;
  let host;
  try {
    host = new URL(url).hostname;
  } catch {
    throw new Error('seed:demo: DATABASE_URL is not a valid URL.');
  }
  if (!LOCAL_HOSTS.has(host)) {
    throw new Error(
      `seed:demo: refusing a non-local database (host "${host}") — it seeds only localhost.`,
    );
  }
  return url;
}

/**
 * A fixed public id: `<prefix>_demoseed` and a 13-digit index — the backend's
 * `^<prefix>_[a-z0-9]{21}$` shape, and the same id on every run.
 *
 * @param {string} prefix
 * @param {number} index
 * @returns {string}
 */
export function demoPublicId(prefix, index) {
  return `${prefix}_demoseed${String(index).padStart(13, '0')}`;
}

/** The 13 contacts the seed adds (the bulk seed brings 12). */
export const DEMO_CONTACTS = [
  {
    username: 'nora.studio',
    fullName: 'Nora Lindqvist',
    followers: 12400,
    email: 'nora@lindqvist.studio',
    tags: ['vip', 'newsletter'],
    via: 'comment',
    days: 9,
    product: 'Linen set',
    plan: 'gold',
  },
  {
    username: 'maya.makes',
    fullName: 'Maya Patel',
    followers: 3820,
    email: 'maya.patel@gmail.com',
    tags: ['price-request'],
    via: 'dm_keyword',
    days: 2,
    product: 'Ceramic mug',
    plan: 'silver',
  },
  {
    username: 'theo_ceramics',
    fullName: 'Theo Marsh',
    followers: 980,
    tags: ['newsletter'],
    via: 'story_reply',
    days: 12,
    product: 'Vase',
  },
  {
    username: 'lina.k',
    fullName: 'Lina Kowalski',
    followers: 21500,
    email: 'lina.k@outlook.com',
    phone: '+14155550132',
    tags: ['vip'],
    via: 'comment',
    days: 14,
    plan: 'gold',
  },
  {
    username: 'samir.designs',
    fullName: 'Samir Haddad',
    followers: 640,
    tags: [],
    via: 'first_message',
    days: 1,
  },
  {
    username: 'jules_bakes',
    fullName: 'Jules Moreau',
    followers: 7300,
    tags: ['giveaway', 'newsletter'],
    via: 'comment',
    days: 6,
    product: 'Table runner',
  },
  {
    username: 'ava.wears',
    fullName: 'Ava Chen',
    followers: 45200,
    email: 'ava@avachen.co',
    tags: ['vip', 'price-request'],
    via: 'comment',
    days: 20,
    product: 'Linen set',
    plan: 'gold',
  },
  {
    username: 'oliver.prints',
    fullName: 'Oliver Brooks',
    followers: 210,
    tags: [],
    via: 'story_mention',
    days: 3,
  },
  {
    username: 'zara.home',
    fullName: 'Zara Ahmed',
    followers: 15800,
    tags: ['newsletter', 'catalog'],
    via: 'dm_keyword',
    days: 11,
    product: 'Table runner',
    plan: 'silver',
  },
  {
    username: 'ben_outdoors',
    fullName: 'Ben Fischer',
    followers: 3300,
    phone: '+447700900123',
    tags: ['catalog'],
    via: 'comment',
    days: 13,
  },
  {
    username: 'priya.paints',
    fullName: 'Priya Nair',
    followers: 8900,
    email: 'priya.nair@yahoo.com',
    tags: ['price-request'],
    via: 'comment',
    days: 16,
    plan: 'bronze',
  },
  {
    username: 'hana.flowers',
    fullName: 'Hana Sato',
    followers: 5600,
    tags: ['vip', 'giveaway'],
    via: 'comment',
    days: 24,
    product: 'Vase',
    plan: 'silver',
  },
  {
    username: 'marco.coffee',
    fullName: 'Marco Silva',
    followers: 760,
    tags: ['newsletter'],
    via: 'first_message',
    days: 30,
  },
];

/**
 * The inbox: one conversation per entry, for `DEMO_CONTACTS[contact]`. Each message is
 * `[sender, text, minutesAgo]`; `taken` says who holds it (`demo` = assigned to the demo user,
 * `member` = the second member, `instagram_app` = handed over to the Instagram app).
 */
export const DEMO_THREADS = [
  {
    contact: 0,
    state: 'waiting_on_us',
    unread: 2,
    taken: 'demo',
    messages: [
      ['contact', 'PRICE', 70],
      ['automation', 'Hi Nora! Here is the spring price list 🌸', 69],
      ['contact', 'Thanks! Do you ship to Sweden?', 40],
      ['team_member', 'Hi Nora — yes, we ship across the EU in 3–5 days.', 31],
      ['contact', 'Amazing. Is the linen set back in stock?', 9],
      ['contact', 'Size M if so 🙏', 6],
    ],
  },
  {
    contact: 1,
    state: 'open',
    unread: 1,
    messages: [
      ['contact', 'link please', 33],
      ['automation', 'Here you go — tap below to open the shop.', 32],
      ['contact', 'Got it, ordering now!', 25],
    ],
  },
  {
    contact: 3,
    state: 'waiting_on_contact',
    unread: 0,
    taken: 'member',
    messages: [
      ['contact', 'Is the medium size true to fit?', 140],
      ['team_member', 'Hi Lina! It runs slightly large — most people size down.', 120],
      ['contact', 'Perfect, thank you', 110],
      ['team_member', 'Anytime! Let us know if you need anything else.', 95],
    ],
  },
  {
    contact: 6,
    state: 'open',
    unread: 3,
    broadcast: true,
    messages: [
      [
        'broadcast',
        'Our holiday gift guide is here — 15% off for the next 48 hours ✨',
        4318,
      ],
      ['contact', 'Ooh! Does the code work on sale items?', 200],
      ['contact', 'Also, how long is delivery?', 190],
      ['contact', '?', 180],
    ],
  },
  {
    contact: 8,
    state: 'waiting_on_us',
    unread: 1,
    taken: 'instagram_app',
    messages: [
      ['contact', 'Do you do custom orders?', 420],
      ['instagram_app', 'Hi Zara! We do — can you send a sketch?', 380],
      ['contact', 'Sending it over now', 330],
      ['contact', 'A round table runner, about 2 m long', 300],
    ],
  },
  {
    contact: 2,
    state: 'closed',
    unread: 0,
    messages: [
      ['contact', 'Loved your story!', 1600],
      ['automation', 'Thank you Theo! Want 10% off your first order?', 1599],
      ['contact', 'Yes please', 1560],
    ],
  },
  {
    contact: 5,
    state: 'open',
    unread: 0,
    messages: [
      ['contact', 'GIVEAWAY', 1840],
      ['automation', 'You are in! Winners are announced Friday.', 1839],
      ['contact', 'Yay, fingers crossed 🤞', 1800],
    ],
  },
  {
    contact: 10,
    state: 'waiting_on_contact',
    unread: 0,
    taken: 'demo',
    messages: [
      ['contact', 'price', 3200],
      ['automation', 'Hi Priya! Prices start at $24 — see the full list below.', 3199],
      ['contact', 'Do you have it in blue?', 3150],
      ['team_member', 'We do — the indigo glaze. Want me to hold one?', 3120],
      ['team_member', 'Happy to help with sizing too!', 3118],
    ],
  },
  {
    contact: 9,
    state: 'waiting_on_us',
    unread: 1,
    messages: [
      ['contact', 'catalog', 4400],
      ['automation', 'Here is our autumn catalog 📖', 4399],
      ['contact', 'Can I pick it up in person?', 4320],
    ],
  },
  {
    contact: 11,
    state: 'closed',
    unread: 0,
    messages: [
      ['contact', 'Hi! Are the vases handmade?', 8700],
      [
        'automation',
        'Hi Hana! Thanks for reaching out — a teammate will reply soon.',
        8699,
      ],
      ['team_member', 'Hi Hana, yes — every vase is thrown by hand in our studio.', 8640],
      ['contact', 'That is lovely', 8630],
      ['contact', 'Which one fits a small bouquet?', 8628],
      ['team_member', 'The Mini Bud vase — 12 cm tall.', 8610],
      ['contact', 'Ordered! Thank you', 8600],
      ['team_member', 'Thank you Hana! It ships tomorrow 💐', 8590],
    ],
  },
];

/** The sent broadcast's audience: the 13 demo contacts first, then the bulk ones. */
export const DEMO_RECIPIENT_COUNT = 20;

/**
 * How each recipient of the sent broadcast ended, by audience position: two failed, two skipped,
 * the rest sent — some of those replied or tapped.
 *
 * @param {number} position
 * @returns {{ status: 'sent' | 'skipped' | 'failed', reason: string | null, replied: boolean, tapped: boolean }}
 */
export function recipientOutcome(position) {
  if (position === 11 || position === 15)
    return { status: 'failed', reason: 'send_failed', replied: false, tapped: false };
  if (position === 12)
    return { status: 'skipped', reason: 'opted_out', replied: false, tapped: false };
  if (position === 18)
    return {
      status: 'skipped',
      reason: 'recent_broadcast',
      replied: false,
      tapped: false,
    };
  return {
    status: 'sent',
    reason: null,
    replied: position % 3 === 0,
    tapped: position % 2 === 0,
  };
}

/** The sent broadcast's counters, from {@link recipientOutcome}. */
export function recipientTotals(count = DEMO_RECIPIENT_COUNT) {
  const totals = { matched: count, sent: 0, skipped: 0, failed: 0, replies: 0, taps: 0 };
  for (let position = 0; position < count; position += 1) {
    const outcome = recipientOutcome(position);
    totals[outcome.status] += 1;
    if (outcome.replied) totals.replies += 1;
    if (outcome.tapped) totals.taps += 1;
  }
  return totals;
}

/** The two named members next to the demo user (the bulk seed's first two other active members). */
const DEMO_MEMBERS = [
  { firstName: 'Isla', lastName: 'Bennett', role: 'Admin' },
  { firstName: 'Leo', lastName: 'Okafor', role: 'Editor' },
];

const BROADCAST_MESSAGES = (text) =>
  JSON.stringify([{ kind: 'text', text, wait_minutes: 0 }]);
const ALL_CONTACTS = JSON.stringify({ op: 'and', items: [] });

/** `now() - <minutes> minutes` as SQL, for a numeric parameter. */
const minutesAgo = (parameter) => `now() - (${parameter}::int * interval '1 minute')`;

/**
 * Seeds the demo workspace into an open client, in one transaction.
 *
 * @param {pg.Client} client
 * @returns {Promise<{ slug: string, changes: Record<string, number>, totals: Record<string, number>, notes: string[] }>}
 */
export async function seedDemo(client) {
  const changes = {};
  const notes = [];
  const count = (key, n) => {
    changes[key] = (changes[key] ?? 0) + n;
  };
  const query = async (sql, params = []) => client.query(sql, params);
  const one = async (sql, params = []) => (await query(sql, params)).rows[0];

  const role = await one(
    'SELECT rolsuper OR rolbypassrls AS bypass FROM pg_roles WHERE rolname = current_user',
  );
  if (!role?.bypass) {
    throw new Error(
      'seed:demo: the database user must bypass row-level security (the compose superuser does).',
    );
  }

  await query('BEGIN');
  try {
    // ── 1. The workspace ────────────────────────────────────────────────────────────────────
    const demoUser = await one(
      'SELECT id FROM auth.users WHERE email = $1 AND deleted_at IS NULL',
      [DEMO_EMAIL],
    );
    if (!demoUser)
      throw new Error(
        `seed:demo: ${DEMO_EMAIL} not found — run magnozy-be's pnpm db:seed:full first.`,
      );

    const org =
      (await one(
        `SELECT o.id, o.slug FROM tenancy.organizations o JOIN app.contacts c ON c.organization_id = o.id
          WHERE c.public_id = $1 AND o.deleted_at IS NULL`,
        [demoPublicId('con', 1)],
      )) ??
      (await one(
        `SELECT o.id, o.slug FROM tenancy.organizations o
          WHERE o.slug LIKE 'bulk-organization-%' AND o.deleted_at IS NULL
            AND EXISTS (SELECT 1 FROM app.channel_accounts a WHERE a.organization_id = o.id AND a.connection_status <> 'revoked')
          ORDER BY (SELECT count(*) FROM app.contacts c WHERE c.organization_id = o.id) DESC, o.id
          LIMIT 1`,
      ));
    if (!org) {
      throw new Error(
        "seed:demo: no bulk organization with an Instagram account — run magnozy-be's BULK_PROFILE=demo BULK_ORGS=3 pnpm db:seed:bulk first.",
      );
    }
    const slugTaken = await one(
      'SELECT 1 FROM tenancy.organizations WHERE slug = $1 AND id <> $2 AND deleted_at IS NULL',
      [DEMO_SLUG, org.id],
    );
    const slug = org.slug === DEMO_SLUG || !slugTaken ? DEMO_SLUG : org.slug;
    if (slug !== DEMO_SLUG)
      notes.push(
        `slug kept as "${slug}": another organization already uses "${DEMO_SLUG}"`,
      );
    count(
      'organization updated',
      (
        await query(
          `UPDATE tenancy.organizations SET name = $2, slug = $3, owner_user_id = $4, updated_at = now()
            WHERE id = $1 AND (name, slug, owner_user_id) IS DISTINCT FROM ($2::varchar, $3::varchar, $4::bigint)`,
          [org.id, DEMO_NAME, slug, demoUser.id],
        )
      ).rowCount,
    );

    const roles = new Map(
      (
        await query(
          `SELECT name, id FROM tenancy.roles WHERE organization_id = $1 AND deleted_at IS NULL AND name IN ('Admin', 'Editor', 'Viewer')`,
          [org.id],
        )
      ).rows.map((row) => [row.name, row.id]),
    );
    if (!roles.has('Admin'))
      throw new Error('seed:demo: the organization has no Admin role.');

    let demoMembership = await one(
      'SELECT id, role_id, status FROM tenancy.memberships WHERE organization_id = $1 AND user_id = $2 AND deleted_at IS NULL',
      [org.id, demoUser.id],
    );
    if (!demoMembership) {
      demoMembership = await one(
        `INSERT INTO tenancy.memberships (public_id, user_id, organization_id, role_id, status, joined_at, created_at, updated_at, tone)
         VALUES ($1, $2, $3, $4, 'active', now() - interval '90 days', now() - interval '90 days', now(), 'lavender') RETURNING id`,
        [demoPublicId('mem', 1), demoUser.id, org.id, roles.get('Admin')],
      );
      count('memberships created', 1);
    } else {
      count(
        'memberships updated',
        (
          await query(
            `UPDATE tenancy.memberships SET status = 'active', role_id = $2, joined_at = COALESCE(joined_at, now()), updated_at = now()
              WHERE id = $1 AND (status <> 'active' OR role_id <> $2)`,
            [demoMembership.id, roles.get('Admin')],
          )
        ).rowCount,
      );
    }

    // ── 7. Members ──────────────────────────────────────────────────────────────────────────
    const others = (
      await query(
        `SELECT id, user_id FROM tenancy.memberships
          WHERE organization_id = $1 AND user_id <> $2 AND status = 'active' AND deleted_at IS NULL ORDER BY id LIMIT 2`,
        [org.id, demoUser.id],
      )
    ).rows;
    if (others.length < DEMO_MEMBERS.length)
      notes.push(`only ${others.length} other active member(s) to name`);
    for (const [index, member] of others.entries()) {
      const plan = DEMO_MEMBERS[index];
      const roleId = roles.get(plan.role) ?? roles.get('Admin');
      count(
        'users renamed',
        (
          await query(
            `UPDATE auth.users SET first_name = $2, last_name = $3, updated_at = now()
              WHERE id = $1 AND (first_name, last_name) IS DISTINCT FROM ($2::varchar, $3::varchar)`,
            [member.user_id, plan.firstName, plan.lastName],
          )
        ).rowCount,
      );
      count(
        'memberships updated',
        (
          await query(
            `UPDATE tenancy.memberships SET role_id = $2, display_name = $3, updated_at = now()
              WHERE id = $1 AND (role_id, display_name) IS DISTINCT FROM ($2::bigint, $3::varchar)`,
            [member.id, roleId, `${plan.firstName} ${plan.lastName}`],
          )
        ).rowCount,
      );
    }
    const secondMembershipId = others[0]?.id ?? demoMembership.id;
    const pendingInvites = Number(
      (
        await one(
          `SELECT count(*) AS n FROM tenancy.membership_invitations i JOIN tenancy.memberships m ON m.id = i.membership_id
            WHERE m.organization_id = $1 AND m.status = 'invited' AND m.deleted_at IS NULL
              AND i.accepted_at IS NULL AND i.revoked_at IS NULL AND i.expires_at > now()`,
          [org.id],
        )
      ).n,
    );
    if (pendingInvites === 0)
      notes.push(
        'no pending invitation (the bulk seed creates them; none left unexpired)',
      );

    // ── 2. A healthy Instagram account ──────────────────────────────────────────────────────
    const account = await one(
      `SELECT id, channel_connection_id FROM app.channel_accounts
        WHERE organization_id = $1 AND connection_status <> 'revoked' ORDER BY id LIMIT 1`,
      [org.id],
    );
    count(
      'channel account updated',
      (
        await query(
          `UPDATE app.channel_accounts SET display_name = $2, connection_status = 'connected', is_automation_enabled = true,
                  paused_at = NULL, paused_by_user_id = NULL, suspended_at = NULL, plan_stop_reason = NULL, plan_stopped_at = NULL,
                  connected_at = LEAST(connected_at, now() - interval '60 days'), connected_by_user_id = $3, updated_at = now()
            WHERE id = $1 AND (display_name <> $2 OR connection_status <> 'connected' OR NOT is_automation_enabled
                  OR paused_at IS NOT NULL OR suspended_at IS NOT NULL OR plan_stop_reason IS NOT NULL
                  OR connected_at > now() - interval '60 days' OR connected_by_user_id IS DISTINCT FROM $3)`,
          [account.id, DEMO_HANDLE, demoUser.id],
        )
      ).rowCount,
    );
    count(
      'instagram profile updated',
      (
        await query(
          `UPDATE app.instagram_accounts SET username = $2, biography = $3, website = $4, account_type = 'business',
                  followers_count = 12840, follows_count = 412, media_count = 286, message_access = 'on',
                  message_access_checked_at = now(), messages_webhook_seen_at = now(), messages_webhook_missing_at = NULL,
                  webhooks_silent_since = NULL, routing_owned_elsewhere_at = NULL, last_event_received_at = now(),
                  profile_synced_at = now(), webhook_subscribed_at = COALESCE(webhook_subscribed_at, now()), updated_at = now()
            WHERE organization_id = $1 AND channel_account_id = $5
              AND (username IS DISTINCT FROM $2 OR biography IS DISTINCT FROM $3 OR followers_count <> 12840
                   OR message_access <> 'on' OR messages_webhook_missing_at IS NOT NULL OR webhooks_silent_since IS NOT NULL
                   OR routing_owned_elsewhere_at IS NOT NULL OR webhook_subscribed_at IS NULL)`,
          [
            org.id,
            DEMO_HANDLE,
            'Handmade ceramics, linen and slow living ✦ Ships worldwide',
            'https://studiocollective.example',
            account.id,
          ],
        )
      ).rowCount,
    );
    count(
      'channel connection updated',
      (
        await query(
          `UPDATE app.channel_connections SET status = 'connected', status_changed_at = now(), last_check_error = NULL,
                  last_checked_at = now(), token_verified_at = now(), disconnected_at = NULL, updated_at = now()
            WHERE organization_id = $1 AND id = $2
              AND (status <> 'connected' OR last_check_error IS NOT NULL OR token_verified_at IS NULL OR disconnected_at IS NOT NULL)`,
          [org.id, account.channel_connection_id],
        )
      ).rowCount,
    );
    count(
      'token expiry extended',
      (
        await query(
          `UPDATE app.channel_connection_tokens SET expires_at = now() + interval '60 days', updated_at = now()
            WHERE organization_id = $1 AND channel_connection_id = $2 AND expires_at IS NOT NULL AND expires_at < now() + interval '30 days'`,
          [org.id, account.channel_connection_id],
        )
      ).rowCount,
    );
    count(
      'health problems resolved',
      (
        await query(
          `UPDATE app.health_problems SET resolved_at = now(), updated_at = now()
            WHERE organization_id = $1 AND resolved_at IS NULL`,
          [org.id],
        )
      ).rowCount,
    );

    // ── 6. Contacts, tags, properties, segments ────────────────────────────────────────────
    const firstMessageMinutes = new Map(
      DEMO_THREADS.map((thread) => [
        thread.contact,
        Math.max(...thread.messages.map((message) => message[2])),
      ]),
    );
    for (const [index, person] of DEMO_CONTACTS.entries()) {
      const firstSeen = Math.max(
        person.days * 1440,
        (firstMessageMinutes.get(index) ?? 0) + 30,
      );
      count(
        'contacts created',
        (
          await query(
            `INSERT INTO app.contacts (public_id, organization_id, channel_account_id, instagram_user_id, username, full_name,
               followers_count, is_following_account, follow_checked_at, is_followed_by_account,
               email, email_collected_at, phone, phone_collected_at, tags, came_in_via, first_seen_at, created_at, updated_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, now(), $8,
               $9::varchar, CASE WHEN $9::varchar IS NULL THEN NULL ELSE now() END,
               $10::varchar, CASE WHEN $10::varchar IS NULL THEN NULL ELSE now() END,
               $11::text[], $12, ${minutesAgo('$13')}, ${minutesAgo('$13')}, now())
             ON CONFLICT DO NOTHING`,
            [
              demoPublicId('con', index + 1),
              org.id,
              account.id,
              `7${String(index + 1).padStart(15, '0')}`,
              person.username,
              person.fullName,
              person.followers,
              person.followers > 3000,
              person.email ?? null,
              person.phone ?? null,
              person.tags,
              person.via,
              firstSeen,
            ],
          )
        ).rowCount,
      );
    }
    const contactRows = (
      await query(
        'SELECT public_id, id FROM app.contacts WHERE organization_id = $1 AND public_id LIKE $2',
        [org.id, 'con\\_demoseed%'],
      )
    ).rows;
    const contactIdByPublicId = new Map(
      contactRows.map((row) => [row.public_id, row.id]),
    );
    const contactIds = DEMO_CONTACTS.map((_, index) => {
      const id = contactIdByPublicId.get(demoPublicId('con', index + 1));
      if (id === undefined)
        throw new Error(
          `seed:demo: contact ${index + 1} could not be inserted (a unique clash).`,
        );
      return id;
    });

    const usedTags = [...new Set(DEMO_CONTACTS.flatMap((person) => person.tags))];
    for (const [index, tag] of usedTags.entries()) {
      count(
        'contact tags created',
        (
          await query(
            `INSERT INTO app.contact_tags (public_id, organization_id, channel_account_id, name, color)
             VALUES ($1, $2, $3, $4, 'gray') ON CONFLICT DO NOTHING`,
            [demoPublicId('ctag', index + 1), org.id, account.id, tag],
          )
        ).rowCount,
      );
    }
    count(
      'tag counts updated',
      (
        await query(
          `INSERT INTO app.contact_tag_counts (organization_id, channel_account_id, tag, contact_count)
           SELECT $1, $2, tag, count(*)::int FROM app.contacts, unnest(tags) AS tag
            WHERE organization_id = $1 AND channel_account_id = $2 AND deleted_at IS NULL GROUP BY tag
           ON CONFLICT (organization_id, channel_account_id, tag)
           DO UPDATE SET contact_count = EXCLUDED.contact_count
            WHERE app.contact_tag_counts.contact_count <> EXCLUDED.contact_count`,
          [org.id, account.id],
        )
      ).rowCount,
    );

    const properties = new Map(
      (
        await query(
          'SELECT property_key, id, property_type FROM app.contact_properties WHERE organization_id = $1 AND channel_account_id = $2',
          [org.id, account.id],
        )
      ).rows.map((row) => [row.property_key, row]),
    );
    const propertyValue = async (contactId, key, column, value) => {
      const property = properties.get(key);
      if (!property) return;
      count(
        'property values created',
        (
          await query(
            `INSERT INTO app.contact_property_values (organization_id, contact_id, contact_property_id, property_type, ${column})
             VALUES ($1, $2, $3, $4, $5) ON CONFLICT DO NOTHING`,
            [org.id, contactId, property.id, property.property_type, value],
          )
        ).rowCount,
      );
    };
    for (const [index, person] of DEMO_CONTACTS.entries()) {
      if (person.product)
        await propertyValue(
          contactIds[index],
          'favorite_product',
          'value_text',
          person.product,
        );
      if (person.plan)
        await propertyValue(contactIds[index], 'plan', 'value_option', person.plan);
      if (person.tags.includes('vip'))
        await propertyValue(contactIds[index], 'vip', 'is_yes', true);
    }
    if (properties.size === 0)
      notes.push('no custom contact properties on the account — property values skipped');

    const segments = [
      [
        'Newsletter subscribers',
        { op: 'and', items: [{ field: 'tags', match: 'any', values: ['newsletter'] }] },
      ],
      [
        'Asked for prices',
        {
          op: 'and',
          items: [{ field: 'tags', match: 'any', values: ['price-request'] }],
        },
      ],
    ];
    for (const [index, [name, conditions]] of segments.entries()) {
      count(
        'segments created',
        (
          await query(
            `INSERT INTO app.segments (public_id, organization_id, channel_account_id, name, conditions, created_by_user_id, updated_by_user_id,
               created_at, updated_at)
             VALUES ($1, $2, $3, $4, $5, $6, $6, now() - interval '10 days', now() - interval '10 days') ON CONFLICT DO NOTHING`,
            [
              demoPublicId('seg', index + 1),
              org.id,
              account.id,
              name,
              JSON.stringify(conditions),
              demoUser.id,
            ],
          )
        ).rowCount,
      );
    }

    // ── 4. Broadcasts ───────────────────────────────────────────────────────────────────────
    const totals = recipientTotals();
    const broadcastRows = [
      {
        index: 1,
        sql: `INSERT INTO app.broadcasts (public_id, organization_id, channel_account_id, name, status, mode, conditions, messages,
                started_at, audience_built_at, finished_at, matched, sent, skipped, failed, replies, taps, created_by_user_id, updated_by_user_id,
                created_at, updated_at)
              VALUES ($1, $2, $3, 'Holiday gift guide', 'done', 'now', $4, $5,
                now() - interval '3 days', now() - interval '3 days', now() - interval '3 days' + interval '25 minutes',
                $7, $8, $9, $10, $11, $12, $6, $6, now() - interval '4 days', now() - interval '3 days') ON CONFLICT DO NOTHING`,
        params: [
          ALL_CONTACTS,
          BROADCAST_MESSAGES(
            'Our holiday gift guide is here — 15% off for the next 48 hours ✨',
          ),
          totals.matched,
          totals.sent,
          totals.skipped,
          totals.failed,
          totals.replies,
          totals.taps,
        ],
      },
      {
        index: 2,
        sql: `INSERT INTO app.broadcasts (public_id, organization_id, channel_account_id, name, status, mode, scheduled_at, conditions, messages,
                created_by_user_id, updated_by_user_id, created_at, updated_at)
              VALUES ($1, $2, $3, 'Weekend flash sale', 'scheduled', 'scheduled', now() + interval '2 days', $4, $5, $6, $6,
                now() - interval '1 day', now() - interval '1 day') ON CONFLICT DO NOTHING`,
        params: [
          ALL_CONTACTS,
          BROADCAST_MESSAGES(
            'Weekend flash sale: everything ceramic is 20% off until Sunday night.',
          ),
        ],
      },
      {
        index: 3,
        sql: `INSERT INTO app.broadcasts (public_id, organization_id, channel_account_id, name, status, mode, conditions, messages,
                created_by_user_id, updated_by_user_id, created_at, updated_at)
              VALUES ($1, $2, $3, 'New year lookbook', 'draft', 'now', $4, $5, $6, $6, now() - interval '5 hours', now() - interval '2 hours')
              ON CONFLICT DO NOTHING`,
        params: [null, BROADCAST_MESSAGES('A first look at our new year collection 🌿')],
      },
    ];
    for (const row of broadcastRows) {
      const [conditions, messages, ...rest] = row.params;
      count(
        'broadcasts created',
        (
          await query(row.sql, [
            demoPublicId('brc', row.index),
            org.id,
            account.id,
            conditions,
            messages,
            demoUser.id,
            ...rest,
          ])
        ).rowCount,
      );
    }
    const sentBroadcast = await one(
      'SELECT id, started_at::text AS started_at FROM app.broadcasts WHERE public_id = $1',
      [demoPublicId('brc', 1)],
    );
    const bulkContacts = (
      await query(
        `SELECT id FROM app.contacts WHERE organization_id = $1 AND channel_account_id = $2 AND deleted_at IS NULL
           AND public_id NOT LIKE 'con\\_demoseed%' ORDER BY id`,
        [org.id, account.id],
      )
    ).rows.map((row) => row.id);
    const audience = [...contactIds, ...bulkContacts].slice(0, DEMO_RECIPIENT_COUNT);
    const sentRecipients = new Set();
    for (const [position, contactId] of audience.entries()) {
      const outcome = recipientOutcome(position);
      if (outcome.status === 'sent') sentRecipients.add(contactId);
      count(
        'broadcast recipients created',
        (
          await query(
            `INSERT INTO app.broadcast_recipients (public_id, organization_id, channel_account_id, broadcast_id, contact_id, broadcast_started_at,
               status, reason, version_number, sent_at, replied_at, tapped_at, created_at, updated_at)
             VALUES ($1, $2, $3, $4, $5, $6::timestamptz, $7::varchar, $8, 1,
               CASE WHEN $7::varchar = 'sent' THEN $6::timestamptz + ($9::int * interval '1 second') END,
               CASE WHEN $10 THEN $6::timestamptz + interval '40 minutes' + ($9::int * interval '1 minute') END,
               CASE WHEN $11 THEN $6::timestamptz + interval '8 minutes' + ($9::int * interval '1 minute') END,
               $6::timestamptz, $6::timestamptz + interval '25 minutes')
             ON CONFLICT DO NOTHING`,
            [
              demoPublicId('brr', position + 1),
              org.id,
              account.id,
              sentBroadcast.id,
              contactId,
              sentBroadcast.started_at,
              outcome.status,
              outcome.reason,
              20 + position * 7,
              outcome.replied,
              outcome.tapped,
            ],
          )
        ).rowCount,
      );
    }

    // ── 3. Inbox ────────────────────────────────────────────────────────────────────────────
    const membershipFor = { demo: demoMembership.id, member: secondMembershipId };
    for (const [threadIndex, thread] of DEMO_THREADS.entries()) {
      const contactId = contactIds[thread.contact];
      const messages = thread.messages;
      const last = messages.at(-1);
      const first = messages[0];
      const responses = messages.filter((message) => message[0] !== 'contact');
      const teamMessages = messages.filter((message) => message[0] === 'team_member');
      const takenBy =
        thread.taken === 'instagram_app'
          ? 'instagram_app'
          : thread.taken
            ? 'team_member'
            : null;
      const takenMinutes = thread.taken
        ? (messages.find(
            (message) =>
              message[0] ===
              (takenBy === 'instagram_app' ? 'instagram_app' : 'team_member'),
          )?.[2] ?? last[2])
        : null;
      const inserted = await query(
        `INSERT INTO app.instagram_conversations (public_id, organization_id, channel_account_id, contact_id, state, unread_count,
           taken_by, taken_by_membership_id, taken_at, last_team_message_at, last_read_at,
           last_message_at, last_message_sender_type, last_message_preview, first_response_at, last_response_at, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7::varchar, $8::bigint,
           CASE WHEN $9::int IS NULL THEN NULL ELSE ${minutesAgo('$9')} END,
           CASE WHEN $10::int IS NULL THEN NULL ELSE ${minutesAgo('$10')} END,
           CASE WHEN $6 = 0 THEN ${minutesAgo('$11')} END,
           ${minutesAgo('$11')}, $12, $13,
           CASE WHEN $14::int IS NULL THEN NULL ELSE ${minutesAgo('$14')} END,
           CASE WHEN $15::int IS NULL THEN NULL ELSE ${minutesAgo('$15')} END,
           ${minutesAgo('$16')}, ${minutesAgo('$11')})
         ON CONFLICT DO NOTHING RETURNING id`,
        [
          demoPublicId('igcv', threadIndex + 1),
          org.id,
          account.id,
          contactId,
          thread.state,
          thread.unread,
          takenBy,
          takenBy === 'team_member' ? membershipFor[thread.taken] : null,
          takenMinutes,
          teamMessages.at(-1)?.[2] ?? null,
          last[2],
          last[0],
          last[1].slice(0, 200),
          responses[0]?.[2] ?? null,
          responses.at(-1)?.[2] ?? null,
          first[2],
        ],
      );
      if (inserted.rowCount === 0) continue;
      count('conversations created', 1);
      const conversationId = inserted.rows[0].id;
      for (const [messageIndex, [sender, text, minutes]] of messages.entries()) {
        await query(
          `INSERT INTO app.instagram_conversation_messages (public_id, organization_id, instagram_conversation_id, channel_account_id, contact_id,
             sender_type, kind, text, meta_message_id, broadcast_id, sent_by_membership_id, send_status, seen_at, sent_at, created_at)
           VALUES ($1, $2, $3, $4, $5, $6::varchar, 'text', $7, $8, $9, $10, $11,
             CASE WHEN $6::varchar <> 'contact' THEN ${minutesAgo('$12')} + interval '1 minute' END,
             ${minutesAgo('$12')}, ${minutesAgo('$12')})`,
          [
            demoPublicId('igcm', (threadIndex + 1) * 100 + messageIndex),
            org.id,
            conversationId,
            account.id,
            contactId,
            sender,
            text,
            `m_demoseed_${threadIndex + 1}_${messageIndex}`,
            sender === 'broadcast' ? sentBroadcast.id : null,
            sender === 'team_member'
              ? (membershipFor[thread.taken] ?? demoMembership.id)
              : null,
            sender === 'team_member' ? 'sent' : null,
            minutes,
          ],
        );
        count('messages created', 1);
      }
    }

    // Activity rows (the audience list inner-joins them), one per demo contact.
    for (const [index, contactId] of contactIds.entries()) {
      const thread = DEMO_THREADS.find((candidate) => candidate.contact === index);
      const inbound =
        thread?.messages.filter((message) => message[0] === 'contact') ?? [];
      const outbound =
        thread?.messages.filter((message) => message[0] !== 'contact') ?? [];
      const person = DEMO_CONTACTS[index];
      const fallback = Math.max(person.days * 1440 - 60, 1);
      count(
        'contact activities created',
        (
          await query(
            `INSERT INTO app.contact_activities (contact_id, organization_id, channel_account_id, last_message_received_at,
               last_direct_message_received_at, last_message_sent_at, first_message_at, comment_count, last_comment_at, last_broadcast_at)
             VALUES ($1, $2, $3, ${minutesAgo('$4')},
               CASE WHEN $5::int IS NULL THEN NULL ELSE ${minutesAgo('$5')} END,
               CASE WHEN $6::int IS NULL THEN NULL ELSE ${minutesAgo('$6')} END,
               ${minutesAgo('$7')}, $8, CASE WHEN $8 > 0 THEN ${minutesAgo('$7')} END,
               CASE WHEN $9 THEN $10::timestamptz END)
             ON CONFLICT DO NOTHING`,
            [
              contactId,
              org.id,
              account.id,
              inbound.at(-1)?.[2] ?? fallback,
              inbound.at(-1)?.[2] ?? null,
              outbound.at(-1)?.[2] ?? null,
              thread ? thread.messages[0][2] : fallback,
              person.via === 'comment' ? 2 : 0,
              sentRecipients.has(contactId),
              sentBroadcast.started_at,
            ],
          )
        ).rowCount,
      );
    }

    // ── 5. Automations ──────────────────────────────────────────────────────────────────────
    count(
      'automations paused',
      (
        await query(
          `UPDATE app.automations SET status = 'paused', state_changed_at = now(), health_status = NULL, health_reason = NULL,
                  health_since = NULL, updated_at = now()
            WHERE id = (SELECT id FROM app.automations WHERE organization_id = $1 AND channel_account_id = $2 AND deleted_at IS NULL
                         AND status = 'live' ORDER BY id DESC LIMIT 1)
              AND (SELECT count(*) FROM app.automations WHERE organization_id = $1 AND channel_account_id = $2 AND deleted_at IS NULL
                   AND status = 'paused') < 2
              AND (SELECT count(*) FROM app.automations WHERE organization_id = $1 AND channel_account_id = $2 AND deleted_at IS NULL
                   AND status = 'live') > 3`,
          [org.id, account.id],
        )
      ).rowCount,
    );
    count(
      'automation counts created',
      (
        await query(
          `INSERT INTO app.automation_counts (organization_id, automation_id, slot, runs_started, taps, followers_gained, messages_sent)
           SELECT a.organization_id, a.id, 0, 8 + (a.id * 37) % 90, (8 + (a.id * 37) % 90) * 9 / 20, (8 + (a.id * 37) % 90) / 9,
                  (8 + (a.id * 37) % 90) * 8 / 5
             FROM app.automations a
            WHERE a.organization_id = $1 AND a.channel_account_id = $2 AND a.deleted_at IS NULL AND a.status IN ('live', 'paused')
              AND NOT EXISTS (SELECT 1 FROM app.automation_counts c WHERE c.organization_id = a.organization_id AND c.automation_id = a.id)
           ON CONFLICT DO NOTHING`,
          [org.id, account.id],
        )
      ).rowCount,
    );
    count(
      'automations last triggered',
      (
        await query(
          `UPDATE app.automations SET last_triggered_at = now() - ((id % 47 + 1) * interval '1 hour')
            WHERE organization_id = $1 AND channel_account_id = $2 AND deleted_at IS NULL AND status IN ('live', 'paused')
              AND last_triggered_at IS NULL`,
          [org.id, account.id],
        )
      ).rowCount,
    );

    const automationStates = (
      await query(
        `SELECT status, count(*)::int AS n FROM app.automations WHERE organization_id = $1 AND deleted_at IS NULL GROUP BY status`,
        [org.id],
      )
    ).rows;
    if (!automationStates.some((row) => row.status === 'draft'))
      notes.push('no draft automation in the workspace');

    const tally = async (table, extra = '') =>
      Number(
        (
          await one(
            `SELECT count(*) AS n FROM ${table} WHERE organization_id = $1 ${extra}`,
            [org.id],
          )
        ).n,
      );
    const totalsInDatabase = {
      'active members': await tally(
        'tenancy.memberships',
        "AND status = 'active' AND deleted_at IS NULL",
      ),
      'pending invitations': pendingInvites,
      contacts: await tally('app.contacts', 'AND deleted_at IS NULL'),
      'contact tags': await tally('app.contact_tags'),
      segments: await tally('app.segments', 'AND deleted_at IS NULL'),
      conversations: await tally('app.instagram_conversations'),
      messages: await tally('app.instagram_conversation_messages'),
      broadcasts: await tally('app.broadcasts', 'AND deleted_at IS NULL'),
      'broadcast recipients': await tally('app.broadcast_recipients'),
      ...Object.fromEntries(
        automationStates.map((row) => [`automations ${row.status}`, row.n]),
      ),
    };

    await query('COMMIT');
    return { slug, changes, totals: totalsInDatabase, notes };
  } catch (error) {
    await query('ROLLBACK').catch(() => undefined);
    throw error;
  }
}

async function main() {
  parseCommandLine(process.argv.slice(2), { usage: 'pnpm seed:demo' });
  const client = new pg.Client({ connectionString: resolveDatabaseUrl(process.env) });
  await client.connect();
  try {
    const { slug, changes, totals, notes } = await seedDemo(client);
    const changed = Object.entries(changes).filter(([, n]) => n > 0);
    console.log(
      `Demo workspace: ${DEMO_NAME} — slug "${slug}" (sign in as ${DEMO_EMAIL}, open /${slug}).`,
    );
    console.log(
      changed.length ? 'Changed:' : 'Nothing to change — the demo was already seeded.',
    );
    for (const [key, n] of changed) console.log(`  ${key}: ${n}`);
    console.log('In the workspace now:');
    for (const [key, n] of Object.entries(totals)) console.log(`  ${key}: ${n}`);
    for (const note of notes) console.log(`Note: ${note}`);
  } finally {
    await client.end();
  }
}

if (isMain(import.meta.url)) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
