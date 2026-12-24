import { QueryClient } from '@tanstack/react-query';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import type { AudienceRule } from '../../shared/audience-filters.ts';
import type * as AudienceSegments from '../../shared/audience-segments.ts';
import { SegmentMenu } from './SegmentMenu.tsx';

const { listAudienceSegments, deleteAudienceSegment, renameAudienceSegment } = vi.hoisted(
  () => ({
    listAudienceSegments: vi.fn(),
    deleteAudienceSegment: vi.fn(async () => undefined),
    renameAudienceSegment: vi.fn(async () => undefined),
  }),
);
vi.mock('../../shared/audience-api.ts', () => ({
  listContacts: vi.fn(async () => ({
    rows: [],
    next: null,
    hasMore: false,
    estimatedTotal: 1,
  })),
}));
vi.mock('../../shared/audience-segments.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof AudienceSegments>()),
  listAudienceSegments,
  deleteAudienceSegment,
  renameAudienceSegment,
}));

const VIP: AudienceRule[] = [{ kind: 'tags', match: 'any', values: ['vip'] }];
const DIWALI = { id: 'seg_diwali', name: 'VIP – Diwali offer', rules: VIP };
const HOLI = { id: 'seg_holi', name: 'VIP – Holi offer', rules: VIP };
const EMAIL = {
  id: 'seg_email',
  name: 'Gave email',
  rules: [{ kind: 'email', value: 'has' }] as AudienceRule[],
};

/** The page's own state around the menu, with a button that sets the rules by hand. */
function Page() {
  const [rules, setRules] = useState<AudienceRule[]>([]);
  return (
    <>
      <SegmentMenu
        accountId="cha_1"
        search={{ q: '', tag: '', sort: 'recent', page: '' }}
        rules={rules}
        onRulesChange={setRules}
        canWrite
      />
      <button type="button" onClick={() => setRules([...VIP])}>
        by hand
      </button>
    </>
  );
}

const trigger = () => screen.findByTestId('audience-segment');

async function pick(name: string) {
  await userEvent.click(await trigger());
  await userEvent.click(
    await screen.findByRole('menuitemradio', { name: (shown) => shown.includes(name) }),
  );
  await waitFor(async () => expect(await trigger()).toHaveTextContent(name));
}

describe('two segments with the same rules (Round 5 bug 13)', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    listAudienceSegments.mockReset();
    listAudienceSegments.mockResolvedValue([DIWALI, HOLI, EMAIL]);
    deleteAudienceSegment.mockClear();
    renameAudienceSegment.mockClear();
  });

  it('shows the picked one, with its check mark', async () => {
    renderWithProviders(<Page />);
    await pick(HOLI.name);
    await userEvent.click(await trigger());
    expect(
      await screen.findByRole('menuitemradio', { name: /Holi/, checked: true }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('menuitemradio', { name: /Diwali/, checked: false }),
    ).toBeInTheDocument();
  });

  it('opens each of three by itself', async () => {
    renderWithProviders(<Page />);
    for (const segment of [HOLI, EMAIL, DIWALI, HOLI]) await pick(segment.name);
  });

  it('renames and deletes the picked one', async () => {
    renderWithProviders(<Page />);
    await pick(HOLI.name);
    await userEvent.click(await trigger());
    await userEvent.click(await screen.findByTestId('audience-segment-rename'));
    const name = await screen.findByRole('textbox', { name: 'Segment name' });
    expect(name).toHaveValue(HOLI.name);
    await userEvent.type(name, '!{Enter}');
    await waitFor(() =>
      expect(renameAudienceSegment).toHaveBeenCalledWith(HOLI.id, `${HOLI.name}!`),
    );
    await waitFor(() => expect(name).not.toBeInTheDocument());
    await userEvent.click(await trigger());
    await userEvent.click(await screen.findByTestId('audience-segment-delete'));
    expect(await screen.findByText(`Delete ${HOLI.name}?`)).toBeInTheDocument();
    await userEvent.click(screen.getByTestId('confirm-accept'));
    await waitFor(() => expect(deleteAudienceSegment).toHaveBeenCalledWith(HOLI.id));
    expect(deleteAudienceSegment).toHaveBeenCalledTimes(1);
  });

  it('renames the one the box was opened for, also when it is gone meanwhile', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    renderWithProviders(<Page />, { queryClient });
    await pick(HOLI.name);
    await userEvent.click(await trigger());
    await userEvent.click(await screen.findByTestId('audience-segment-rename'));
    const name = await screen.findByRole('textbox', { name: 'Segment name' });
    listAudienceSegments.mockResolvedValue([DIWALI, EMAIL]);
    await queryClient.invalidateQueries();
    await waitFor(() => expect(listAudienceSegments).toHaveBeenCalledTimes(2));
    expect(name).toHaveValue(HOLI.name);
    await userEvent.type(name, '{Enter}');
    await waitFor(() =>
      expect(renameAudienceSegment).toHaveBeenCalledWith(HOLI.id, HOLI.name),
    );
  });

  it('still names a saved segment a filter made by hand matches', async () => {
    renderWithProviders(<Page />);
    await screen.findByTestId('audience-segment');
    await userEvent.click(screen.getByRole('button', { name: 'by hand' }));
    await waitFor(async () => expect(await trigger()).toHaveTextContent(DIWALI.name));
  });
});
