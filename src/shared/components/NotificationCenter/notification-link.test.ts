import { describe, expect, it } from 'vitest';

import { notificationLinkTarget, pageLinkLocation } from './notification-link.ts';

const ORIGIN = 'https://app.magnozy.test';

function target(href: string | null, organizationSlug: string | null = 'acme') {
  return notificationLinkTarget({ href, origin: ORIGIN, organizationSlug });
}

const page = (href: string) => ({ kind: 'page', href });
const settings = (hash: string) => ({ kind: 'settings', hash });

describe('notificationLinkTarget — the server’s team links (C1)', () => {
  it.each([
    `/organization/acme/automations/aut_k3m9x2p7q4w8z1r5t6y0u`,
    `/organization/acme/automations`,
    `/organization/acme/inbox/igcv_a1b2c3d4e5f6g7h8i9j0k`,
    `/organization/acme/broadcasts/bc_a1b2c3d4e5f6g7h8i9j0k`,
    `/organization/acme/audience`,
    `/organization/acme/automations#settings/organization/connected-accounts`,
    `/organization/acme/automations#settings/organization/billing`,
  ])('opens %s in the app as it is', (path) => {
    expect(target(`${ORIGIN}${path}`)).toEqual(page(path));
  });

  it('keeps the link’s team, even when another team is open', () => {
    expect(target(`${ORIGIN}/organization/beta/automations`, 'acme')).toEqual(
      page('/organization/beta/automations'),
    );
  });

  it('keeps the search and the hash', () => {
    expect(target(`${ORIGIN}/organization/acme/inbox?filter=unread#top`)).toEqual(
      page('/organization/acme/inbox?filter=unread#top'),
    );
  });

  it('opens a same-origin link outside a team as it is', () => {
    expect(target(`${ORIGIN}/workspaces`, null)).toEqual(page('/workspaces'));
  });
});

describe('notificationLinkTarget — a team link on another origin', () => {
  it.each([
    // A deploy preview, a local website against the hosted API, www against the apex.
    'https://deploy-preview-12--magnozy.netlify.app/organization/acme/automations/aut_x',
    'http://localhost:5173/organization/acme/automations/aut_x',
    'https://www.app.magnozy.test/organization/acme/automations/aut_x',
  ])('opens %s here, by its path alone', (href) => {
    expect(target(href)).toEqual(page('/organization/acme/automations/aut_x'));
  });

  it('keeps the search and the settings hash', () => {
    expect(
      target(
        'https://deploy-preview-12--magnozy.netlify.app/organization/acme/automations?x=1#settings/organization/billing',
      ),
    ).toEqual(page('/organization/acme/automations?x=1#settings/organization/billing'));
  });
});

describe('notificationLinkTarget — a bare path stored before C1', () => {
  it.each([
    ['/health', '/organization/acme/automations'],
    ['/contacts', '/organization/acme/audience'],
    ['/contacts/con_1', '/organization/acme/audience/con_1'],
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
    expect(target(href)).toEqual(page(expected));
  });

  it.each([
    ['/instagram', 'settings/organization/connected-accounts'],
    ['/billing', 'settings/organization/billing'],
    ['/billing/', 'settings/organization/billing'],
    ['/settings/members', 'settings/organization/members'],
  ])('opens %s as Settings over the page already open', (href, hash) => {
    expect(target(href)).toEqual(settings(hash));
    expect(target(href, null)).toEqual(settings(hash));
  });

  it('maps the same bare path written with this origin', () => {
    expect(target(`${ORIGIN}/health`)).toEqual(page('/organization/acme/automations'));
  });

  it('opens no page when no team is open to map it onto', () => {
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
    'https://elsewhere.test/promo',
    'https://elsewhere.test/health',
    'https://elsewhere.test/instagram',
    'https://elsewhere.test/organization',
    'https://elsewhere.test/organizations/acme',
    '//elsewhere.test/health',
    '/\\elsewhere.test/health',
    '/\t/elsewhere.test',
    'javascript:alert(1)',
    'data:text/html,<p>hi</p>',
    'mailto:someone@elsewhere.test',
    'ftp://elsewhere.test/organization/acme/automations',
  ])('does not follow %s', (href) => {
    expect(target(href)).toBeNull();
  });

  it('does not follow a same-origin link whose path would leave the origin', () => {
    expect(target(`${ORIGIN}//elsewhere.test/x`)).toBeNull();
  });
});

describe('pageLinkLocation', () => {
  it('splits a page href into the router’s path, parsed search and hash', () => {
    expect(
      pageLinkLocation('/organization/acme/inbox?filter=unread&page=2#settings/x'),
    ).toEqual({
      to: '/organization/acme/inbox',
      search: { filter: 'unread', page: 2 },
      hash: 'settings/x',
    });
  });

  it('leaves no hash when the href has none', () => {
    expect(pageLinkLocation('/organization/acme/audience')).toEqual({
      to: '/organization/acme/audience',
      search: {},
      hash: undefined,
    });
  });
});
