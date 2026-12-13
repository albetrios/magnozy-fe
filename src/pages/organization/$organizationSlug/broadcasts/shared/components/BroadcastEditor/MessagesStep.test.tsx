import { fireEvent, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { blankMessage, type EditorMessage } from '../../broadcast-editor-model.ts';
import { EditorPreview } from './EditorPreview.tsx';
import { MessagesStep } from './MessagesStep.tsx';

const api = vi.hoisted(() => ({
  writeMessageWithAi: vi.fn(async () => 'Written for you'),
}));
vi.mock('../../broadcasts-api.ts', () => api);

/** The step and the live preview, sharing the messages like the editor does. */
function Harness({ initial }: { initial: EditorMessage[] }) {
  const [messages, setMessages] = useState(initial);
  return (
    <>
      <MessagesStep messages={messages} onChange={setMessages} error={null} />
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
    fireEvent.click(screen.getByTestId('broadcast-editor-message-add-link-0'));
    expect(screen.getAllByRole('textbox').length).toBeGreaterThan(1);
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
});
