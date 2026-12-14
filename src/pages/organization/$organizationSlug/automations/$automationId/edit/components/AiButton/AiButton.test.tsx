import { fireEvent, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { HttpError } from '@/shared/errors/HttpError.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { testValues } from '../BuilderSections/builder-test-values.ts';
import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { AiButton } from './AiButton.tsx';

const { suggestMock, notifyErrorMock } = vi.hoisted(() => ({
  suggestMock: vi.fn(),
  notifyErrorMock: vi.fn(),
}));

vi.mock('@/shared/api/ai-writer-api.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  suggestAutomationText: suggestMock,
}));
vi.mock('@/shared/errors/errorHandler.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  notifyError: notifyErrorMock,
}));

/** The builder form the button reads its way to start and name from. */
function Form({ children }: { children: ReactNode }) {
  return (
    <BuilderTestForm
      values={{ ...testValues(), triggerType: 'comment', name: 'Send the guide' }}
    >
      {children}
    </BuilderTestForm>
  );
}

describe('AiButton', () => {
  beforeEach(() => {
    suggestMock.mockReset();
    notifyErrorMock.mockReset();
  });

  it('asks for suggestions for the way to start and hands them to its section', async () => {
    suggestMock.mockResolvedValue(['price', 'info']);
    const onSuggest = vi.fn();
    renderWithProviders(
      <Form>
        <AiButton target="keywords" onSuggest={onSuggest} />
      </Form>,
    );
    fireEvent.click(await screen.findByTestId('builder-ai-keywords'));
    await waitFor(() => expect(onSuggest).toHaveBeenCalledWith(['price', 'info']));
    expect(suggestMock).toHaveBeenCalledWith({
      target: 'keywords',
      triggerType: 'comment',
      context: 'Send the guide',
    });
  });

  it('hides, with no toast, when the AI writer is off', async () => {
    suggestMock.mockImplementation(async () => {
      throw new HttpError('AI writer not found', 404, '/x', 'POST', {
        error: { reason: 'ai_writer_disabled' },
      });
    });
    const onSuggest = vi.fn();
    renderWithProviders(
      <Form>
        <AiButton target="tags" onSuggest={onSuggest} />
      </Form>,
    );
    fireEvent.click(await screen.findByTestId('builder-ai-tags'));
    await waitFor(() =>
      expect(screen.queryByTestId('builder-ai-tags')).not.toBeInTheDocument(),
    );
    expect(onSuggest).not.toHaveBeenCalled();
    expect(notifyErrorMock).not.toHaveBeenCalled();
  });

  it('says so when the writer fails another way', async () => {
    suggestMock.mockImplementation(async () => {
      throw new HttpError('Boom', 500, '/x', 'POST', {});
    });
    renderWithProviders(
      <Form>
        <AiButton target="hello" onSuggest={vi.fn()} />
      </Form>,
    );
    fireEvent.click(await screen.findByTestId('builder-ai-hello'));
    await waitFor(() => expect(notifyErrorMock).toHaveBeenCalled());
    expect(screen.getByTestId('builder-ai-hello')).toBeInTheDocument();
  });

  it('stays still when disabled', async () => {
    renderWithProviders(
      <Form>
        <AiButton target="hello" onSuggest={vi.fn()} disabled />
      </Form>,
    );
    expect(await screen.findByTestId('builder-ai-hello')).toBeDisabled();
  });
});
