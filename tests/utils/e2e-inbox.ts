import type { Page, Route } from '@playwright/test';

/**
 * One chat of the team inbox, answered in the browser (`page.route`): no local workspace has an
 * Instagram account or a chat, and Meta cannot be asked for one. Everything else — the session,
 * the workspace, the guards — is magnozy-be's own. The log holds one message of every kind of
 * picture or video a chat draws, between enough text to scroll.
 */
export const INBOX_CHAT = {
  id: 'igcv_e2echat0000000000000',
  handle: '@sunny',
} as const;

/** A second chat, to have a list to come back to. */
const OTHER_CHAT_ID = 'igcv_e2eother000000000000';

/** Every tile the chat draws, by the name a test reports, and its place among the chat's media buttons. */
export const INBOX_MEDIA_TILES = [
  'photo',
  'video',
  'GIF or sticker (an image)',
  'shared post',
  'shared reel',
  'story reply',
  'story mention',
  'grid photo',
  'grid video',
] as const;

/** One purple second, 90 × 160 (VP8): a video that really loads and plays. */
const CLIP_WEBM_BASE64 =
  'GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQJChYECGFOAZwEAAAAAAAJ+EU2bdLpNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHYTbuMU6uEElTDZ1OsggEeTbuMU6uEHFO7a1OsggJo7AEAAAAAAABZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmsirXsYMPQkBNgI1MYXZmNjAuMTYuMTAwV0GNTGF2ZjYwLjE2LjEwMESJiECPQAAAAAAAFlSua8GuAQAAAAAAADjXgQFzxYjEhZDFyk3kXZyBACK1nIN1bmSIgQCGhVZfVlA4g4EBI+ODhAvrwgDgibCBWrqBoJqBAhJUw2f8c3OgY8CAZ8iaRaOHRU5DT0RFUkSHjUxhdmY2MC4xNi4xMDBzc9ZjwItjxYjEhZDFyk3kXWfIoUWjh0VOQ09ERVJEh5RMYXZjNjAuMzEuMTAyIGxpYnZweGfIoUWjiERVUkFUSU9ORIeTMDA6MDA6MDEuMDAwMDAwMDAwAB9DtnVAw+eBAKPWgQAAgDAGAJ0BKloAoAAARwiFhYiFhIgCAgJ1qgP4A/oCBsqT4Iaqk13EOqpNdxDqqTXcQ6qk13EOqpNdxBgA/v7A6//xID6sdf/Ehf/pb3WTof/0pACjmIEAyAARAgABEBAAGAAYWC/0AAiFa2AAAKOYgQGQABECAAEQEAAYABhYL/QACIVrYAAAo5iBAlgAEQIAARAQABgAGFgv9AAIhWtgAACjmIEDIAARAgABEBAAGAAYWC/0AAiFa2AAABxTu2uRu4+zgQC3iveBAfGCAZ/wgQM=';

const pictureSvg = (width: number, height: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#7c5cff"/><circle cx="50%" cy="50%" r="180" fill="#ffd166"/></svg>`;

/** Under Instagram's media CDN, the one host the page's CSP shows pictures and plays videos from. */
const MEDIA_ORIGIN = 'https://e2e.cdninstagram.com';
const picture = (name: string) => `${MEDIA_ORIGIN}/${name}.jpg`;
const clip = (name: string) => `${MEDIA_ORIGIN}/${name}.webm`;

const HOUR_MS = 60 * 60 * 1000;
const isoBefore = (milliseconds: number) =>
  new Date(Date.now() - milliseconds).toISOString();

function conversation(id: string, username: string) {
  return {
    id,
    contact: {
      id: `ct_${username}`,
      username,
      full_name: username,
      profile_picture_url: null,
    },
    channel_account_id: 'cha_e2eaccount00000000000',
    state: 'open',
    taken_by: null,
    taken_by_member_id: null,
    taken_at: null,
    snoozed_until: null,
    unread_count: 0,
    last_message: {
      sender_type: 'contact',
      kind: 'text',
      preview: 'See you soon',
      at: isoBefore(HOUR_MS),
    },
    window: { is_open: true, ends_at: isoBefore(-22 * HOUR_MS) },
    updated_at: isoBefore(HOUR_MS),
  };
}

/** The chat's messages, oldest first; each a minute after the one before. */
function chatMessages() {
  const talk = (from: string) =>
    Array.from({ length: 8 }, (_, line) => ({
      kind: 'text',
      text: `${from} ${line + 1}`,
    }));
  const drawn = [
    ...talk('Hello'),
    { kind: 'image', attachments: [{ type: 'image', url: picture('photo') }] },
    { kind: 'video', attachments: [{ type: 'video', url: clip('video') }] },
    { kind: 'image', attachments: [{ type: 'image', url: picture('gif') }] },
    {
      kind: 'shared_post',
      attachments: [
        { type: 'share', url: picture('post'), caption: 'Festive sale: 30% off' },
      ],
    },
    { kind: 'shared_post', attachments: [{ type: 'ig_reel', url: clip('reel') }] },
    {
      kind: 'story_reply',
      text: 'Love it',
      attachments: [{ type: 'story_reply', url: picture('story') }],
    },
    {
      kind: 'story_mention',
      attachments: [{ type: 'story_mention', url: picture('mention') }],
    },
    {
      kind: 'image',
      attachments: [
        { type: 'image', url: picture('grid') },
        { type: 'video', url: clip('grid') },
      ],
    },
    ...talk('And then'),
    {
      kind: 'text',
      text: 'On its way',
      sender_type: 'team_member',
      send_status: 'failed',
      // Meta never confirmed it: Retry asks first.
      failure_reason: 'no_answer',
    },
  ];
  return drawn.map((message, index) => ({
    id: `igcm_e2e${index}`,
    sender_type: 'contact',
    text: null,
    attachments: [],
    reaction: null,
    automation: null,
    broadcast: null,
    sent_by: null,
    send_status: null,
    failure_reason: null,
    is_edited: false,
    is_unsent: false,
    tap: null,
    seen_at: null,
    sent_at: isoBefore(HOUR_MS + (drawn.length - index) * 60 * 1000),
    ...message,
  }));
}

const answer = (route: Route, data: unknown, meta: Record<string, unknown> = {}) =>
  route.fulfill({ json: { data, meta: { request_id: 'e2e-inbox', ...meta } } });

/** Answers the inbox's reads (and its media) with {@link INBOX_CHAT}. Call before opening the inbox. */
export async function mockInboxChat(page: Page): Promise<void> {
  const chat = conversation(INBOX_CHAT.id, 'sunny');
  const other = conversation(OTHER_CHAT_ID, 'rainy');
  const messages = chatMessages().reverse();
  const lastPage = { pagination: { next: null, has_more: false } };
  await page.route('**/api/v1/app/social/instagram/conversations**', (route) => {
    const { pathname } = new URL(route.request().url());
    const [id, part] = pathname.split('/conversations')[1]?.split('/').slice(1) ?? [];
    if (!id) return answer(route, [chat, other], lastPage);
    if (id === 'counts') {
      return answer(route, { unread: 0, mine: 0, unassigned: 2, waiting_on_us: 0 });
    }
    if (id === 'changes') {
      return answer(route, [], {
        next_since: isoBefore(0),
        is_full_reload_needed: false,
      });
    }
    if (part === 'messages') return answer(route, messages, lastPage);
    return answer(route, id === OTHER_CHAT_ID ? other : chat);
  });
  await page.route('**/api/v1/app/contacts/ct_*', (route) =>
    answer(route, {
      id: 'ct_sunny',
      email: 'sunny@example.com',
      phone: null,
      tags: ['vip'],
      first_automation: null,
    }),
  );
  await page.route('**/api/v1/app/contact-tags**', (route) => answer(route, []));
  await page.route(`${MEDIA_ORIGIN}/**`, (route) => {
    const url = route.request().url();
    if (url.endsWith('.webm')) {
      return route.fulfill({
        contentType: 'video/webm',
        body: Buffer.from(CLIP_WEBM_BASE64, 'base64'),
      });
    }
    // Her photo is a tall one, as a phone takes it.
    const body = url === picture('photo') ? pictureSvg(600, 1200) : pictureSvg(800, 600);
    return route.fulfill({ contentType: 'image/svg+xml', body });
  });
}
