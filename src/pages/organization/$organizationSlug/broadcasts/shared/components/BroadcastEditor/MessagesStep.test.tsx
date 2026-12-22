import { fireEvent, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { HttpError } from '@/shared/errors/HttpError.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import {
  blankMessage,
  type EditorMessage,
  valuesOf,
} from '../../broadcast-editor-model.ts';
import { broadcastFixture } from '../../broadcasts.fixtures.ts';
import { EditorPreview } from './EditorPreview.tsx';
import { MessagesStep } from './MessagesStep.tsx';

const writeMock = vi.hoisted(() => vi.fn(async (_input: unknown) => 'Written for you'));
vi.mock('@/shared/api/ai-writer-api.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  writeBroadcastMessage: writeMock,
}));
const { getUrlMock } = vi.hoisted(() => ({ getUrlMock: vi.fn() }));
vi.mock('@/shared/api/uploads-api.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getUploadDownloadUrl: getUrlMock,
}));
const notifyError = vi.hoisted(() => vi.fn());
vi.mock('@/shared/notify/index.ts', () => ({
  notify: { error: notifyError, success: vi.fn(), info: vi.fn() },
}));

/** The step and the live preview, sharing the messages like the editor does. */
function Harness({
  initial,
  accountId = 'cha_1',
}: {
  initial: EditorMessage[];
  accountId?: string | null;
}) {
  const [messages, setMessages] = useState(initial);
  return (
    <>
      <MessagesStep
        messages={messages}
        aiContext={{ accountId, broadcastName: 'Spring drop' }}
        onChange={setMessages}
        error={null}
      />
      <EditorPreview messages={messages} />
    </>
  );
}

describe('MessagesStep', () => {
  it('fills two messages from a "Start with" chip', async () => {
    renderWithProviders(<Harness initial={[blankMessage()]} />);
    fireEvent.click(await screen.findByTestId('broadcast-starter-link'));
    expect(
      await screen.findByTestId('broadcast-editor-message-text-1'),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('broadcast-starter-link')).not.toBeInTheDocument();
  });

  it('puts a quick-insert text into the message and the preview', async () => {
    renderWithProviders(<Harness initial={[blankMessage()]} />);
    const chips = await screen.findByRole('group', { name: /ready-made|snippet|quick/i });
    const chip = chips.querySelector('button');
    expect(chip).not.toBeNull();
    if (chip) fireEvent.click(chip);
    const text = screen.getByTestId('broadcast-editor-message-text-0');
    expect((text as HTMLTextAreaElement).value).not.toBe('');
    expect(screen.getByTestId('broadcast-editor-preview')).toHaveTextContent(
      (text as HTMLTextAreaElement).value.slice(0, 20),
    );
  });

  it('writes with AI and adds a link button from the toolbar', async () => {
    renderWithProviders(<Harness initial={[{ ...blankMessage(), text: 'Hi' }]} />);
    fireEvent.click(await screen.findByTestId('broadcast-editor-message-ai-0'));
    await waitFor(() =>
      expect(
        (screen.getByTestId('broadcast-editor-message-text-0') as HTMLTextAreaElement)
          .value,
      ).toBe('Written for you'),
    );
    expect(writeMock).toHaveBeenCalledWith({
      channelAccountId: 'cha_1',
      broadcastName: 'Spring drop',
      currentText: 'Hi',
    });
    fireEvent.click(screen.getByTestId('broadcast-editor-message-add-link-0'));
    expect(screen.getAllByRole('textbox').length).toBeGreaterThan(1);
  });

  it('hides the AI tool, with no toast, once the AI writer says it is off', async () => {
    writeMock.mockImplementationOnce(async () => {
      throw new HttpError('AI writer not found', 404, '/x', 'POST', {
        error: { reason: 'ai_writer_disabled' },
      });
    });
    renderWithProviders(<Harness initial={[{ ...blankMessage(), text: 'Hi' }]} />);
    fireEvent.click(await screen.findByTestId('broadcast-editor-message-ai-0'));
    await waitFor(() =>
      expect(
        screen.queryByTestId('broadcast-editor-message-ai-0'),
      ).not.toBeInTheDocument(),
    );
    expect(
      (screen.getByTestId('broadcast-editor-message-text-0') as HTMLTextAreaElement)
        .value,
    ).toBe('Hi');
    expect(notifyError).not.toHaveBeenCalled();
  });

  it('has no AI tool before the broadcast has an account', async () => {
    renderWithProviders(
      <Harness initial={[{ ...blankMessage(), text: 'Hi' }]} accountId={null} />,
    );
    expect(
      await screen.findByTestId('broadcast-editor-message-add-link-0'),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('broadcast-editor-message-ai-0')).not.toBeInTheDocument();
  });

  it('adds "Add message 2"', async () => {
    renderWithProviders(<Harness initial={[{ ...blankMessage(), text: 'Hi' }]} />);
    const add = await screen.findByTestId('broadcast-editor-add-message');
    expect(add).toHaveTextContent('Add message 2');
    fireEvent.click(add);
    expect(
      await screen.findByTestId('broadcast-editor-message-text-1'),
    ).toBeInTheDocument();
  });

  it('shows a picked picture on the card, offering png and jpeg only', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:hero');
    renderWithProviders(<Harness initial={[{ ...blankMessage(), text: 'Hi' }]} />);
    const input = await screen.findByTestId('broadcast-editor-message-image-input-0');
    expect(input).toHaveAttribute('accept', 'image/png,image/jpeg');
    fireEvent.change(input, {
      target: { files: [new File(['bytes'], 'hero.png', { type: 'image/png' })] },
    });
    expect(await screen.findByAltText('hero.png')).toHaveAttribute('src', 'blob:hero');
  });

  it('reopens a saved picture + text as one card with its saved picture (#75)', async () => {
    getUrlMock.mockResolvedValue('https://files.example.com/upl_1?sig=x');
    const { messages } = valuesOf(
      broadcastFixture({
        messages: [
          { kind: 'image', wait_minutes: 0, upload_id: 'upl_1' },
          { kind: 'text', wait_minutes: 0, text: 'Hi' },
        ],
      }),
      'UTC',
    );
    renderWithProviders(<Harness initial={messages} />);
    // The card and the preview each show the saved picture.
    await waitFor(() =>
      expect(screen.getAllByTestId('broadcast-saved-picture')).toHaveLength(2),
    );
    expect(getUrlMock).toHaveBeenCalledWith('upl_1');
    // The card names its picture; the preview's bubble keeps it as decoration.
    expect(
      screen.getAllByTestId('broadcast-saved-picture').map((picture) => picture.alt),
    ).toEqual(['Picture', '']);
    expect(
      (screen.getByTestId('broadcast-editor-message-text-0') as HTMLTextAreaElement)
        .value,
    ).toBe('Hi');
    expect(screen.queryByTestId('broadcast-editor-message-text-1')).toBeNull();
  });

  it('says a picture Instagram refuses, and keeps the card as it was', async () => {
    notifyError.mockReset();
    renderWithProviders(<Harness initial={[{ ...blankMessage(), text: 'Hi' }]} />);
    const input = await screen.findByTestId('broadcast-editor-message-image-input-0');
    fireEvent.change(input, {
      target: { files: [new File(['bytes'], 'a.webp', { type: 'image/webp' })] },
    });
    expect(notifyError).toHaveBeenCalledWith('Pick a PNG or JPEG picture.');
    const big = new File(['bytes'], 'big.jpg', { type: 'image/jpeg' });
    Object.defineProperty(big, 'size', { value: 9 * 1024 * 1024 });
    fireEvent.change(input, { target: { files: [big] } });
    expect(notifyError).toHaveBeenLastCalledWith(
      'That picture is too big — the limit is 8 MB.',
    );
    expect(screen.queryByAltText('big.jpg')).not.toBeInTheDocument();
  });
});
