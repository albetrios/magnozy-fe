import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { conversationFixture } from '../../../shared/inbox.fixtures.ts';
import { Composer } from './Composer.tsx';

const can = vi.hoisted(() => ({ value: true }));

vi.mock('@/shared/hooks/useCan/index.ts', () => ({ useCan: () => can.value }));
vi.mock('@/shared/tenancy/my-organization-summaries.ts', () => ({
  useMyOrganizationSummaries: () => ({ data: [] }),
}));
const notifyError = vi.hoisted(() => vi.fn());
vi.mock('@/shared/notify/index.ts', () => ({
  notify: { error: notifyError, info: vi.fn(), success: vi.fn() },
}));
vi.mock('../../../shared/inbox-api.ts', () => ({
  sendReply: vi.fn(),
  sendAttachment: vi.fn(),
}));

const { sendAttachment } = await import('../../../shared/inbox-api.ts');

/** Picks `file` in one of the attach menu's hidden pickers. */
function pickFile(testId: string, file: File) {
  fireEvent.change(screen.getByTestId(testId), { target: { files: [file] } });
}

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

  it('offers only what Instagram takes in each picker', async () => {
    can.value = true;
    renderWithProviders(<Composer conversation={conversationFixture()} />);
    await screen.findByTestId('inbox-composer');
    expect(screen.getByTestId('inbox-attach-media-input')).toHaveAttribute(
      'accept',
      'image/png,image/jpeg',
    );
    expect(screen.getByTestId('inbox-attach-file-input').getAttribute('accept')).toBe(
      'audio/aac,audio/mp4,audio/x-m4a,audio/wav,application/pdf',
    );
  });

  it('uploads and sends a picked photo', async () => {
    can.value = true;
    vi.mocked(sendAttachment).mockReset();
    vi.mocked(sendAttachment).mockResolvedValue(
      {} as Awaited<ReturnType<typeof sendAttachment>>,
    );
    const conversation = conversationFixture();
    renderWithProviders(<Composer conversation={conversation} />);
    await screen.findByTestId('inbox-composer');
    const photo = new File(['bytes'], 'photo.jpg', { type: 'image/jpeg' });
    pickFile('inbox-attach-media-input', photo);
    await waitFor(() =>
      expect(sendAttachment).toHaveBeenCalledWith(
        expect.objectContaining({
          conversationId: conversation.id,
          file: photo,
          idempotencyKey: expect.any(String),
        }),
      ),
    );
  });

  it('says a type Instagram refuses, and sends nothing', async () => {
    can.value = true;
    vi.mocked(sendAttachment).mockReset();
    notifyError.mockReset();
    renderWithProviders(<Composer conversation={conversationFixture()} />);
    await screen.findByTestId('inbox-composer');
    pickFile(
      'inbox-attach-media-input',
      new File(['bytes'], 'sticker.webp', { type: 'image/webp' }),
    );
    expect(notifyError).toHaveBeenCalledWith(
      'Instagram takes PNG or JPEG photos, voice notes (AAC, M4A, WAV) and PDFs.',
    );
    expect(sendAttachment).not.toHaveBeenCalled();
  });

  it('says a picture over its 8 MB cap is too big', async () => {
    can.value = true;
    vi.mocked(sendAttachment).mockReset();
    notifyError.mockReset();
    renderWithProviders(<Composer conversation={conversationFixture()} />);
    await screen.findByTestId('inbox-composer');
    const big = new File(['bytes'], 'big.png', { type: 'image/png' });
    Object.defineProperty(big, 'size', { value: 8 * 1024 * 1024 + 1 });
    pickFile('inbox-attach-media-input', big);
    expect(notifyError).toHaveBeenCalledWith(
      'That file is too big — the limit for it is 8 MB.',
    );
    expect(sendAttachment).not.toHaveBeenCalled();
  });
});
