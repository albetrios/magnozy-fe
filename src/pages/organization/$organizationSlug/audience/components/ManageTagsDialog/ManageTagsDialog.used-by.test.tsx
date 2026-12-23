import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { tagFixture } from '../../shared/audience.fixtures.ts';
import { ManageTagsDialog } from './ManageTagsDialog.tsx';

const { http, notify } = vi.hoisted(() => ({
  http: { get: vi.fn(), patch: vi.fn(), post: vi.fn(), delete: vi.fn() },
  notify: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));
vi.mock('@/core/http/fetch-client.ts', () => ({ apiClient: http }));
vi.mock('@/shared/notify/index.ts', async (original) => ({
  ...(await original<object>()),
  notify,
}));

const customer = tagFixture({ id: 'ctg_1', tag: 'customer', name: 'customer' });
const buyer = tagFixture({ id: 'ctg_2', tag: 'buyer', name: 'buyer' });
const lead = tagFixture({ id: 'ctg_3', tag: 'lead', name: 'lead' });

const segment = (name: string, items: unknown[]) => ({
  id: `seg_${name}`,
  name,
  conditions: { op: 'and', items },
});

function open(tags = [customer, buyer]) {
  return renderWithProviders(
    <ManageTagsDialog
      open
      onOpenChange={vi.fn()}
      accountId="cha_1"
      tags={tags}
      canWrite
    />,
  );
}

const row = (tag: string) => within(screen.getByTestId(`audience-tag-${tag}`));

const warnings = {
  request_id: 'req_1',
  warnings: [
    {
      code: 'contact_tag_in_use',
      tag: 'customer',
      automations: [],
      segments: [{ id: 'seg_1', name: 'Not customers yet' }],
    },
  ],
};

/** The segments are read once the box opens; the row warns from them. */
const segmentsRead = () => waitFor(() => expect(http.get).toHaveBeenCalled());

describe('ManageTagsDialog and the saved segments that use a tag (Round 5 bug 7)', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    http.get.mockResolvedValue({
      data: [
        segment('Not customers yet', [
          { field: 'tags', match: 'none', values: ['customer'] },
        ]),
        segment('Made for a broadcast', [
          {
            op: 'or',
            items: [{ field: 'tags', match: 'any', values: ['customer'] }],
          },
        ]),
      ],
    });
    http.patch.mockResolvedValue({ data: {}, meta: warnings });
    http.post.mockResolvedValue({ data: {}, meta: warnings });
    http.delete.mockResolvedValue({ data: null });
  });

  it('names the segments before a rename is saved, and again when it is done', async () => {
    open();
    await segmentsRead();
    fireEvent.click(row('customer').getByRole('button', { name: 'Rename' }));
    expect(await screen.findByTestId('audience-tag-rename-used-by')).toHaveTextContent(
      'Used by 2 saved segments: Not customers yet, Made for a broadcast.',
    );
    expect(http.patch).not.toHaveBeenCalled();
    fireEvent.change(screen.getByTestId('audience-tag-rename-input'), {
      target: { value: 'client' },
    });
    fireEvent.click(screen.getByTestId('audience-tag-rename-save'));
    await waitFor(() =>
      expect(notify.success).toHaveBeenCalledWith(
        'Renamed customer to client',
        expect.objectContaining({
          description: expect.stringContaining('Not customers yet') as string,
        }),
      ),
    );
  });

  it('asks before merging a used tag, naming the segments, and again when it is done', async () => {
    const user = userEvent.setup();
    open();
    await segmentsRead();
    await user.click(row('customer').getByRole('button', { name: 'Merge into…' }));
    await user.click(await screen.findByRole('menuitem', { name: 'buyer' }));
    const box = await screen.findByTestId('confirm-dialog');
    expect(box).toHaveTextContent('Merge customer into buyer?');
    expect(box).toHaveTextContent('Not customers yet, Made for a broadcast');
    expect(http.post).not.toHaveBeenCalled();
    await user.click(screen.getByTestId('confirm-accept'));
    await waitFor(() =>
      expect(notify.success).toHaveBeenCalledWith(
        'Merged customer into buyer',
        expect.objectContaining({
          description: expect.stringContaining('Not customers yet') as string,
        }),
      ),
    );
  });

  it('names the segments in the delete box, beside the people count', async () => {
    open();
    await segmentsRead();
    fireEvent.click(row('customer').getByRole('button', { name: 'Delete' }));
    const box = await screen.findByTestId('confirm-dialog');
    await waitFor(() => expect(box).toHaveTextContent('Not customers yet'));
    expect(box).toHaveTextContent('It comes off 4 people.');
  });

  it('keeps one click for a tag no segment uses', async () => {
    const user = userEvent.setup();
    http.post.mockResolvedValue({ data: {}, meta: { request_id: 'req_2' } });
    open([customer, buyer, lead]);
    await segmentsRead();
    fireEvent.click(row('buyer').getByRole('button', { name: 'Rename' }));
    expect(screen.queryByTestId('audience-tag-rename-used-by')).not.toBeInTheDocument();
    fireEvent.click(row('buyer').getByRole('button', { name: 'Cancel' }));
    await user.click(row('buyer').getByRole('button', { name: 'Merge into…' }));
    await user.click(await screen.findByRole('menuitem', { name: 'lead' }));
    await waitFor(() => expect(http.post).toHaveBeenCalled());
    expect(screen.queryByTestId('confirm-dialog')).not.toBeInTheDocument();
    await waitFor(() =>
      expect(notify.success).toHaveBeenCalledWith('Merged buyer into lead'),
    );
  });

  it('names the segments of the tag it merges into: they gain or lose people too', async () => {
    const user = userEvent.setup();
    http.post.mockResolvedValue({ data: {}, meta: { request_id: 'req_2' } });
    open();
    await segmentsRead();
    await user.click(row('buyer').getByRole('button', { name: 'Merge into…' }));
    await user.click(await screen.findByRole('menuitem', { name: 'customer' }));
    expect(await screen.findByTestId('confirm-dialog')).toHaveTextContent(
      'Not customers yet, Made for a broadcast',
    );
    expect(http.post).not.toHaveBeenCalled();
    await user.click(screen.getByTestId('confirm-accept'));
    await waitFor(() =>
      expect(notify.success).toHaveBeenCalledWith(
        'Merged buyer into customer',
        expect.objectContaining({
          description: expect.stringContaining('Made for a broadcast') as string,
        }),
      ),
    );
  });

  it('names the segments of a tag whose name a rename takes, before it is saved', async () => {
    open();
    await segmentsRead();
    fireEvent.click(row('buyer').getByRole('button', { name: 'Rename' }));
    fireEvent.change(screen.getByTestId('audience-tag-rename-input'), {
      target: { value: 'Customer' },
    });
    expect(await screen.findByTestId('audience-tag-rename-used-by')).toHaveTextContent(
      'Not customers yet, Made for a broadcast',
    );
    http.patch.mockResolvedValue({ data: {}, meta: { request_id: 'req_2' } });
    fireEvent.click(screen.getByTestId('audience-tag-rename-save'));
    await waitFor(() =>
      expect(notify.success).toHaveBeenCalledWith(
        'Renamed buyer to customer',
        expect.objectContaining({
          description: expect.stringContaining('Made for a broadcast') as string,
        }),
      ),
    );
  });

  it('asks before a merge into a tag a teammate used in a segment a moment ago', async () => {
    const user = userEvent.setup();
    open([buyer, lead]);
    await segmentsRead();
    http.get.mockResolvedValue({
      data: [
        segment('Saved a moment ago', [
          { field: 'tags', match: 'any', values: ['lead'] },
        ]),
      ],
    });
    await user.click(row('buyer').getByRole('button', { name: 'Merge into…' }));
    await waitFor(() => expect(http.get).toHaveBeenCalledTimes(2));
    await user.click(await screen.findByRole('menuitem', { name: 'lead' }));
    expect(await screen.findByTestId('confirm-dialog')).toHaveTextContent(
      'Saved a moment ago',
    );
  });

  it('reads the segments again when a delete is asked for', async () => {
    open();
    await segmentsRead();
    await waitFor(() => expect(http.get).toHaveBeenCalledTimes(1));
    http.get.mockResolvedValue({
      data: [
        segment('Saved a moment ago', [
          { field: 'tags', match: 'any', values: ['buyer'] },
        ]),
      ],
    });
    fireEvent.click(row('buyer').getByRole('button', { name: 'Delete' }));
    const box = await screen.findByTestId('confirm-dialog');
    await waitFor(() => expect(box).toHaveTextContent('Saved a moment ago'));
  });

  it('names three segments in the done message and counts the rest', async () => {
    const names = ['One', 'Two', 'Three', 'Four', 'Five'];
    http.patch.mockResolvedValue({
      data: {},
      meta: {
        request_id: 'req_3',
        warnings: [
          {
            code: 'contact_tag_in_use',
            tag: 'customer',
            automations: [],
            segments: names.map((name) => ({ id: `seg_${name}`, name })),
          },
        ],
      },
    });
    open();
    await segmentsRead();
    fireEvent.click(row('customer').getByRole('button', { name: 'Rename' }));
    fireEvent.change(screen.getByTestId('audience-tag-rename-input'), {
      target: { value: 'client' },
    });
    fireEvent.click(screen.getByTestId('audience-tag-rename-save'));
    await waitFor(() =>
      expect(notify.success).toHaveBeenCalledWith(
        'Renamed customer to client',
        expect.objectContaining({
          description: expect.stringContaining(
            'Used by 5 saved segments: One, Two, Three, +2.',
          ) as string,
        }),
      ),
    );
  });

  it('warns by the count while the names cannot be read', async () => {
    http.get.mockRejectedValue(new Error('offline'));
    open([{ ...customer, used_by: { automation_count: 0, segment_count: 1 } }, buyer]);
    await screen.findByTestId('audience-tag-customer');
    fireEvent.click(row('customer').getByRole('button', { name: 'Rename' }));
    expect(await screen.findByTestId('audience-tag-rename-used-by')).toHaveTextContent(
      'Used by 1 saved segment.',
    );
  });

  it('still warns when the read names are older than the count', async () => {
    http.get.mockResolvedValue({ data: [] });
    const { queryClient } = open([
      customer,
      { ...buyer, used_by: { automation_count: 0, segment_count: 1 } },
    ]);
    await segmentsRead();
    await waitFor(() => expect(queryClient.isFetching()).toBe(0));
    fireEvent.click(row('buyer').getByRole('button', { name: 'Rename' }));
    expect(await screen.findByTestId('audience-tag-rename-used-by')).toHaveTextContent(
      'Used by 1 saved segment.',
    );
  });
});
