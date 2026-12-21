import { describe, expect, it } from 'vitest';

import { notificationLinkTarget } from './notification-link.ts';

const ORIGIN = 'https://app.magnozy.test';

function target(href: string | null, organizationSlug: string | null = 'acme') {
  return notificationLinkTarget({ href, origin: ORIGIN, organizationSlug });
}

describe('notificationLinkTarget — the server’s team links (C1)', () => {
  it.each([
    [
      `${ORIGIN}/organization/acme/automations/aut_k3m9x2p7q4w8z1r5t6y0u`,
      '/organization/acme/automations/aut_k3m9x2p7q4w8z1r5t6y0u',
    ],
    [`${ORIGIN}/organization/acme/automations`, '/organization/acme/automations'],
    [
      `${ORIGIN}/organization/acme/inbox/igcv_a1b2c3d4e5f6g7h8i9j0k`,
      '/organization/acme/inbox/igcv_a1b2c3d4e5f6g7h8i9j0k',
    ],
    [
      `${ORIGIN}/organization/acme/broadcasts/bc_a1b2c3d4e5f6g7h8i9j0k`,
      '/organization/acme/broadcasts/bc_a1b2c3d4e5f6g7h8i9j0k',
    ],
    [`${ORIGIN}/organization/acme/audience`, '/organization/acme/audience'],
    [
      `${ORIGIN}/organization/acme/automations#settings/organization/connected-accounts`,
      '/organization/acme/automations#settings/organization/connected-accounts',
    ],
    [
      `${ORIGIN}/organization/acme/automations#settings/organization/billing`,
      '/organization/acme/automations#settings/organization/billing',
    ],
  ])('opens %s in the app as %s', (href, expected) => {
    expect(target(href)).toBe(expected);
  });

  it('keeps the link’s team, even when another team is open', () => {
    expect(target(`${ORIGIN}/organization/beta/automations`, 'acme')).toBe(
      '/organization/beta/automations',
    );
  });

  it('keeps the search and the hash', () => {
    expect(target(`${ORIGIN}/organization/acme/inbox?filter=unread#top`)).toBe(
      '/organization/acme/inbox?filter=unread#top',
    );
  });

  it('opens a same-origin link outside a team as it is', () => {
    expect(target(`${ORIGIN}/workspaces`, null)).toBe('/workspaces');
  });
});

describe('notificationLinkTarget — a bare path stored before C1', () => {
  it.each([
    ['/health', '/organization/acme/automations'],
    [
      '/instagram',
      '/organization/acme/automations#settings/organization/connected-accounts',
    ],
    ['/billing', '/organization/acme/automations#settings/organization/billing'],
    ['/contacts', '/organization/acme/audience'],
    ['/health/', '/organization/acme/automations'],
    [
      '/inbox/igcv_a1b2c3d4e5f6g7h8i9j0k',
      '/organization/acme/inbox/igcv_a1b2c3d4e5f6g7h8i9j0k',
    ],
    [
      '/automations/aut_k3m9x2p7q4w8z1r5t6y0u',
      '/organization/acme/automations/aut_k3m9x2p7q4w8z1r5t6y0u',
    ],
    [
      '/broadcasts/bc_a1b2c3d4e5f6g7h8i9j0k',
      '/organization/acme/broadcasts/bc_a1b2c3d4e5f6g7h8i9j0k',
    ],
  ])('maps %s onto the open team as %s', (href, expected) => {
    expect(target(href)).toBe(expected);
  });

  it('maps the same bare path written with this origin', () => {
    expect(target(`${ORIGIN}/health`)).toBe('/organization/acme/automations');
  });

  it('opens nothing when no team is open to map it onto', () => {
    expect(target('/health', null)).toBeNull();
    expect(target('/inbox/igcv_a1b2c3d4e5f6g7h8i9j0k', null)).toBeNull();
  });
});

describe('notificationLinkTarget — what is never followed', () => {
  it('opens nothing for a notice without a link', () => {
    expect(target(null)).toBeNull();
    expect(target('')).toBeNull();
  });

  it.each([
    'https://elsewhere.test/organization/acme/automations',
    'http://app.magnozy.test/organization/acme/automations',
    'https://app.magnozy.test.elsewhere.test/organization/acme/automations',
    '//elsewhere.test/health',
    '/\\elsewhere.test/health',
    '/\t/elsewhere.test',
    'javascript:alert(1)',
    'data:text/html,<p>hi</p>',
    'mailto:someone@elsewhere.test',
  ])('does not follow %s', (href) => {
    expect(target(href)).toBeNull();
  });

  it('does not follow a same-origin link whose path would leave the origin', () => {
    expect(target(`${ORIGIN}//elsewhere.test/x`)).toBeNull();
  });
});
