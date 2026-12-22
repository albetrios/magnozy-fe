import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { HttpError } from '@/shared/errors/HttpError.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { startOptionOf } from '../../../../shared/start-catalog.ts';
import { valuesFromSeed } from '../../edit.mapping.ts';
import { testValues } from '../BuilderSections/builder-test-values.ts';
import { BuilderSheet } from './BuilderSheet.tsx';

const createAutomation = vi.hoisted(() => vi.fn());
const updateAutomation = vi.hoisted(() => vi.fn());
vi.mock('../../edit.api.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  createAutomation,
  updateAutomation,
}));

vi.mock('@/shared/hooks/useUnsavedChangesGuard/index.ts', () => ({
  useUnsavedChangesGuard: () => ({
    guardDialog: null,
    isBlocked: false,
    confirmDiscard: (exit: () => void) => exit(),
  }),
}));

const seed = startOptionOf('comment')?.seed;
if (!seed) throw new Error('missing seed');
const values = valuesFromSeed(seed, {
  helloText: 'Hi',
  helloButton: 'Send it',
  followText: 'Follow',
  followVisit: 'Visit',
  followConfirm: 'Done',
  emailWording: 'Email?',
  phoneWording: 'Phone?',
  message: 'Here it is',
  publicReplies: ['a', 'b', 'c'],
  starterQuestions: [],
});

describe('BuilderSheet', () => {
  it('shows the sections of a comment automation, without a step rail', async () => {
    renderWithProviders(
      <BuilderSheet
        detail={null}
        initialValues={values}
        channelAccountId="cha_1"
        isCopy={false}
        canWrite
        onClose={vi.fn()}
        onSaved={vi.fn()}
        onDiscardCopy={vi.fn()}
      />,
    );
    expect(await screen.findByTestId('builder-section-where')).toBeInTheDocument();
    expect(screen.getByTestId('builder-section-publicReply')).toBeInTheDocument();
    expect(screen.queryByTestId('builder-step-where')).not.toBeInTheDocument();
  });

  it('closes through the footer', async () => {
    const onClose = vi.fn();
    renderWithProviders(
      <BuilderSheet
        detail={null}
        initialValues={values}
        channelAccountId="cha_1"
        isCopy={false}
        canWrite
        onClose={onClose}
        onSaved={vi.fn()}
        onDiscardCopy={vi.fn()}
      />,
    );
    fireEvent.click(await screen.findByTestId('builder-footer-close'));
    expect(onClose).toHaveBeenCalled();
  });

  it('focuses the link name go-live’s save refused once its confirm has closed (#42)', async () => {
    const rule = 'Use 1 to 64 letters, digits, "_", "=" or "-".';
    createAutomation.mockRejectedValueOnce(
      new HttpError('Bad Request', 400, '/app/automations', 'POST', {
        error: {
          type: 'validation_error',
          detail: 'Invalid values for fields in request',
          errors: [{ field: 'body.ref_code', message: rule }],
        },
      }),
    );
    renderWithProviders(
      <BuilderSheet
        detail={null}
        initialValues={testValues('ref_link', { name: 'Summer', refCode: 'summer sale' })}
        channelAccountId="cha_1"
        isCopy={false}
        canWrite
        onClose={vi.fn()}
        onSaved={vi.fn()}
        onDiscardCopy={vi.fn()}
      />,
    );
    fireEvent.click(await screen.findByTestId('builder-golive'));
    fireEvent.click(await screen.findByTestId('builder-golive-confirm'));

    await waitFor(() =>
      expect(screen.queryByTestId('builder-golive-confirm')).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(screen.getByTestId('builder-ref-code')).toHaveFocus());
    expect(screen.getByTestId('builder-ref-code-error')).toHaveTextContent(rule);
  });

  it.each([
    ['hello (bug 35)', testValues('story_mention', { name: 'A', helloOn: true })],
    [
      'comment options (#37)',
      testValues('dm_keyword', {
        name: 'A',
        keywords: ['guide'],
        helloOn: true,
        publicReplyOn: true,
        hideComment: true,
      }),
    ],
  ])(
    'saves an untouched draft whose stored %s no step shows before it goes live',
    async (_, stored) => {
      updateAutomation.mockReset().mockReturnValueOnce(new Promise(() => {}));
      renderWithProviders(
        <BuilderSheet
          detail={{
            id: 'aut_1',
            status: 'draft',
            channelAccountId: 'cha_1',
            health: null,
            proPartsOff: [],
            linkUrl: null,
            updatedAt: '2026-12-01T00:00:00Z',
            updatedByUserId: null,
            steps: {},
            values: stored,
          }}
          initialValues={stored}
          channelAccountId="cha_1"
          isCopy={false}
          canWrite
          onClose={vi.fn()}
          onSaved={vi.fn()}
          onDiscardCopy={vi.fn()}
        />,
      );
      fireEvent.click(await screen.findByTestId('builder-golive'));
      fireEvent.click(await screen.findByTestId('builder-golive-confirm'));
      await waitFor(() => expect(updateAutomation).toHaveBeenCalled());
      expect(updateAutomation.mock.lastCall?.[1]).toMatchObject({
        is_public_reply_enabled: false,
        is_hide_comment_after_direct_message_enabled: false,
        steps: { hello: { on: stored.triggerType === 'dm_keyword' } },
      });
    },
  );

  it('keeps the pick while the scope changes, and saves "Any post" without it (#17)', async () => {
    createAutomation.mockReturnValueOnce(new Promise(() => {}));
    renderWithProviders(
      <BuilderSheet
        detail={null}
        initialValues={testValues('comment', { name: 'Guide', keywords: ['guide'] })}
        channelAccountId="cha_1"
        isCopy={false}
        canWrite
        onClose={vi.fn()}
        onSaved={vi.fn()}
        onDiscardCopy={vi.fn()}
      />,
    );
    fireEvent.click(await screen.findByTestId('builder-scope-specific'));
    fireEvent.change(await screen.findByTestId('builder-post-id'), {
      target: { value: '17890001' },
    });
    fireEvent.click(screen.getByTestId('builder-scope-any'));
    fireEvent.click(screen.getByTestId('builder-scope-specific'));
    expect(await screen.findByTestId('builder-post-id')).toHaveValue('17890001');
    fireEvent.click(screen.getByTestId('builder-scope-any'));
    fireEvent.click(screen.getByTestId('builder-save'));
    await waitFor(() => expect(createAutomation).toHaveBeenCalled());
    expect(createAutomation.mock.lastCall?.[1]).toMatchObject({
      target_scope: 'any',
      target_instagram_media_id: null,
    });
  });

  it('blocks Save on a pasted post link and takes Go live to the box (#20)', async () => {
    renderWithProviders(
      <BuilderSheet
        detail={null}
        initialValues={testValues('comment', {
          name: 'Guide',
          keywords: ['guide'],
          targetScope: 'specific',
        })}
        channelAccountId="cha_1"
        isCopy={false}
        canWrite
        onClose={vi.fn()}
        onSaved={vi.fn()}
        onDiscardCopy={vi.fn()}
      />,
    );
    const box = await screen.findByTestId('builder-post-id');
    fireEvent.change(box, { target: { value: 'https://www.instagram.com/p/C1abc/' } });
    expect(screen.getByTestId('builder-hint')).toHaveTextContent(
      'A post ID is only numbers.',
    );
    expect(screen.getByTestId('builder-save')).toBeDisabled();
    fireEvent.click(screen.getByTestId('builder-golive'));
    await waitFor(() => expect(box).toHaveFocus());
    expect(screen.queryByTestId('builder-golive-confirm')).not.toBeInTheDocument();
    fireEvent.change(box, { target: { value: ' 17890001 ' } });
    expect(screen.getByTestId('builder-save')).toBeEnabled();
  });

  it('asks for the starter message’s link and opens its box from Go live (#16)', async () => {
    const starter = "Here's the link you asked for 🎁 Tap the button below to open it.";
    renderWithProviders(
      <BuilderSheet
        detail={null}
        initialValues={testValues('comment', {
          name: 'Guide',
          keywords: ['guide'],
          messages: [{ kind: 'text', id: 'm', text: starter, links: [], waitMinutes: 0 }],
        })}
        channelAccountId="cha_1"
        isCopy={false}
        canWrite
        onClose={vi.fn()}
        onSaved={vi.fn()}
        onDiscardCopy={vi.fn()}
      />,
    );
    expect(await screen.findByTestId('builder-hint')).toHaveTextContent(
      'Add your link to message 1',
    );
    // A draft may be saved without it.
    expect(screen.getByTestId('builder-save')).toBeEnabled();
    fireEvent.click(screen.getByTestId('builder-golive'));
    fireEvent.change(await screen.findByTestId('builder-link-title'), {
      target: { value: 'Get the guide' },
    });
    fireEvent.change(screen.getByTestId('builder-link-url'), {
      target: { value: 'https://a.com/guide' },
    });
    fireEvent.click(screen.getByTestId('builder-link-save'));
    await waitFor(() =>
      expect(screen.queryByTestId('builder-link-title')).not.toBeInTheDocument(),
    );
    expect(screen.getByTestId('builder-hint')).not.toHaveTextContent('Add your link');
    fireEvent.click(screen.getByTestId('builder-golive'));
    expect(await screen.findByTestId('builder-golive-confirm')).toBeInTheDocument();
  });
});
