import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { conversationFixture } from '../../../shared/inbox.fixtures.ts';
import { Composer } from './Composer.tsx';

const can = vi.hoisted(() => ({ value: true }));

vi.mock('@/shared/hooks/useCan/index.ts', () => ({ useCan: () => can.value }));
vi.mock('@/shared/tenancy/my-organization-summaries.ts', () => ({
  useMyOrganizationSummaries: () => ({ data: [] }),
}));
vi.mock('../../../shared/inbox-api.ts', () => ({ sendReply: vi.fn() }));

describe('Composer', () => {
  it('renders the reply field and send button for a writer', async () => {
    can.value = true;
    renderWithProviders(<Composer conversation={conversationFixture()} />);
    expect(await screen.findByTestId('inbox-composer')).toBeInTheDocument();
    expect(screen.getByTestId('inbox-send')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Attach a photo or file' }),
    ).toBeInTheDocument();
  });

  it('caps the field height (D37)', async () => {
    can.value = true;
    renderWithProviders(<Composer conversation={conversationFixture()} />);
    expect((await screen.findByTestId('inbox-composer')).className).toContain('max-h-35');
  });

  it('shows a read-only note to a viewer', async () => {
    can.value = false;
    const { container } = renderWithProviders(
      <Composer conversation={conversationFixture()} />,
    );
    await waitFor(() =>
      expect(container.querySelector('[data-slot="composer"]')).toBeInTheDocument(),
    );
    expect(screen.queryByTestId('inbox-composer')).not.toBeInTheDocument();
  });
});
