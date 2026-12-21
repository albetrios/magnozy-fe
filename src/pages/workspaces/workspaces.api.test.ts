import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ZodType } from 'zod';

const { wireRows } = vi.hoisted(() => ({ wireRows: { value: [] as unknown[] } }));
// The real parse, with the island's own schema: what the wire says is what the card reads.
vi.mock('@/shared/api/fetch-all-pages.ts', () => ({
  fetchAllPages: vi.fn(async (_path: string, schema: ZodType) =>
    wireRows.value.map((row) => schema.parse(row)),
  ),
}));

import { fetchWorkspaceCards } from './workspaces.api.ts';

const ACME_ID = `org_${'a'.repeat(21)}`;

function wireRow(overrides: Record<string, unknown> = {}) {
  return {
    id: ACME_ID,
    name: 'Acme Inc.',
    slug: 'acme',
    logo_color: 'sage',
    role: { name: 'Editor' },
    live_automations_count: 3,
    status: 'ACTIVE',
    ...overrides,
  };
}

describe('fetchWorkspaceCards', () => {
  beforeEach(() => {
    wireRows.value = [];
  });

  it('maps a row to its card', async () => {
    wireRows.value = [wireRow()];
    expect(await fetchWorkspaceCards()).toEqual([
      {
        id: ACME_ID,
        name: 'Acme Inc.',
        slug: 'acme',
        logoColor: 'sage',
        roleName: 'Editor',
        liveAutomations: 3,
        paused: false,
      },
    ]);
  });

  // #77: the list carries each team's status, and a closed team is tagged "Paused" — SUSPENDED
  // or ARCHIVED, which magnozy-be closes alike, mapped where the guard and the store map it.
  it('marks a SUSPENDED or ARCHIVED team paused — never an ACTIVE one', async () => {
    wireRows.value = [
      wireRow({ status: 'SUSPENDED' }),
      wireRow({ status: 'ARCHIVED', slug: 'archived' }),
      wireRow({ status: 'ACTIVE', slug: 'active' }),
    ];
    const cards = await fetchWorkspaceCards();
    expect(cards.map((card) => [card.slug, card.paused])).toEqual([
      ['acme', true],
      ['archived', true],
      ['active', false],
    ]);
  });

  it('reads a missing or unknown status as active rather than failing the row', async () => {
    const withoutStatus = Object.fromEntries(
      Object.entries(wireRow()).filter(([key]) => key !== 'status'),
    );
    wireRows.value = [withoutStatus, wireRow({ status: 'LOCKED', slug: 'locked' })];
    const cards = await fetchWorkspaceCards();
    expect(cards.map((card) => card.paused)).toEqual([false, false]);
  });

  it('leaves out a row without a slug (a personal workspace)', async () => {
    wireRows.value = [wireRow({ slug: null })];
    expect(await fetchWorkspaceCards()).toEqual([]);
  });
});
