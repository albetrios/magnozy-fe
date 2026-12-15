import { describe, expect, it } from 'vitest';

import {
  DEFAULT_DATABASE_URL,
  DEMO_CONTACTS,
  DEMO_RECIPIENT_COUNT,
  DEMO_THREADS,
  demoPublicId,
  recipientOutcome,
  recipientTotals,
  resolveDatabaseUrl,
} from './seed-demo.mjs';

const MINUTES_PER_WEEK = 7 * 24 * 60;

describe('resolveDatabaseUrl', () => {
  it('falls back to the docker-compose database', () => {
    expect(resolveDatabaseUrl({})).toBe(DEFAULT_DATABASE_URL);
  });

  it('prefers DATABASE_URL, then E2E_DATABASE_URL', () => {
    const local = 'postgresql://a:b@127.0.0.1:5433/other';
    expect(
      resolveDatabaseUrl({ DATABASE_URL: local, E2E_DATABASE_URL: DEFAULT_DATABASE_URL }),
    ).toBe(local);
    expect(resolveDatabaseUrl({ E2E_DATABASE_URL: local })).toBe(local);
  });

  it('refuses a database that is not on this machine', () => {
    expect(() =>
      resolveDatabaseUrl({ DATABASE_URL: 'postgresql://a:b@db.example.com:5432/magnozy' }),
    ).toThrow(/refusing a non-local database/);
  });

  it('refuses a URL it cannot parse', () => {
    expect(() => resolveDatabaseUrl({ DATABASE_URL: 'not a url' })).toThrow(
      /not a valid URL/,
    );
  });
});

describe('demoPublicId', () => {
  it("matches the backend's <prefix>_[a-z0-9]{21} shape and is stable", () => {
    expect(demoPublicId('con', 7)).toBe('con_demoseed0000000000007');
    expect(demoPublicId('igcv', 1)).toMatch(/^[a-z]{2,5}_[a-z0-9]{21}$/);
  });
});

describe('the demo data', () => {
  it('gives every conversation 3–8 messages inside the last 7 days, newest last', () => {
    for (const thread of DEMO_THREADS) {
      expect(thread.messages.length).toBeGreaterThanOrEqual(3);
      expect(thread.messages.length).toBeLessThanOrEqual(8);
      const minutes = thread.messages.map((message) => message[2]);
      expect(Math.max(...minutes)).toBeLessThan(MINUTES_PER_WEEK);
      expect([...minutes].sort((left, right) => right - left)).toEqual(minutes);
    }
  });

  it('opens at most one conversation per contact (the backend keeps one per contact)', () => {
    const contacts = DEMO_THREADS.map((thread) => thread.contact);
    expect(new Set(contacts).size).toBe(contacts.length);
    for (const contact of contacts) expect(DEMO_CONTACTS[contact]).toBeDefined();
  });

  it("keeps unread counts to the contact's trailing messages", () => {
    for (const thread of DEMO_THREADS) {
      let trailing = 0;
      for (const [sender] of [...thread.messages].reverse()) {
        if (sender !== 'contact') break;
        trailing += 1;
      }
      expect(thread.unread).toBeLessThanOrEqual(trailing);
    }
  });

  it('has one conversation assigned to the demo user and one handed over to the Instagram app', () => {
    expect(DEMO_THREADS.some((thread) => thread.taken === 'demo')).toBe(true);
    expect(DEMO_THREADS.some((thread) => thread.taken === 'instagram_app')).toBe(true);
  });

  it('writes contact emails and phones the database accepts', () => {
    for (const person of DEMO_CONTACTS) {
      if (person.email)
        expect(person.email).toMatch(/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/);
      if (person.phone) expect(person.phone).toMatch(/^\+?[0-9]{10,15}$/);
    }
  });
});

describe('the sent broadcast', () => {
  it('mixes sent, replied, tapped, skipped and failed recipients', () => {
    const statuses = Array.from({ length: DEMO_RECIPIENT_COUNT }, (_, position) =>
      recipientOutcome(position),
    );
    expect(new Set(statuses.map((outcome) => outcome.status))).toEqual(
      new Set(['sent', 'skipped', 'failed']),
    );
    for (const outcome of statuses) {
      if (outcome.status !== 'sent')
        expect(outcome.replied || outcome.tapped).toBe(false);
      expect(outcome.reason === null).toBe(outcome.status === 'sent');
    }
  });

  it('counts its numbers from the recipients', () => {
    const totals = recipientTotals();
    expect(totals.matched).toBe(DEMO_RECIPIENT_COUNT);
    expect(totals.sent + totals.skipped + totals.failed).toBe(DEMO_RECIPIENT_COUNT);
    expect(totals.replies).toBeGreaterThan(0);
    expect(totals.taps).toBeGreaterThan(0);
    expect(totals.failed).toBeGreaterThan(0);
  });
});
