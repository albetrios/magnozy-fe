import { QueryClient } from '@tanstack/react-query';
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { channelAccountQueryKeys } from '@/shared/api/channel-accounts-query-keys.ts';
import { HttpError } from '@/shared/errors/HttpError.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import type { PlanLockableFeature } from '../../../../shared/plan-locks.ts';
import { startOptionOf } from '../../../../shared/start-catalog.ts';
import { detailFromWire, valuesFromSeed } from '../../edit.mapping.ts';
import { testValues } from '../BuilderSections/builder-test-values.ts';
import { BuilderSheet } from './BuilderSheet.tsx';

const createAutomation = vi.hoisted(() => vi.fn());
const updateAutomation = vi.hoisted(() => vi.fn());
vi.mock('../../edit.api.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  createAutomation,
  updateAutomation,
}));

const plan = vi.hoisted(() => ({
  locks: new Set<PlanLockableFeature>(),
  read: vi.fn<() => Promise<ReadonlySet<PlanLockableFeature>>>(),
}));
vi.mock('../../../../shared/hooks/usePlanLocks/index.ts', () => ({
  usePlanLocks: () => plan.locks,
  useReadPlanLocks: () => plan.read,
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
  afterEach(() => {
    plan.locks = new Set();
  });

  it('never says Ready while a paid step is on, and Go live waits (AU-L3)', async () => {
    plan.locks = new Set(['email_ask']);
    const email = testValues('dm_keyword', {
      name: 'Emails',
      keywords: ['guide'],
      emailOn: true,
    });
    const sheet = (initialValues: typeof email) => (
      <BuilderSheet
        detail={null}
        initialValues={initialValues}
        channelAccountId="cha_1"
        handle={null}
        isCopy={false}
        canWrite
        onClose={vi.fn()}
        onSaved={vi.fn()}
        onDiscardCopy={vi.fn()}
      />
    );
    const { unmount } = renderWithProviders(sheet(email));
    const hint = await screen.findByTestId('builder-hint');
    expect(hint).toHaveTextContent(
      '“Ask for their email” is on the Creator plan. Turn it off, or upgrade in Billing.',
    );
    expect(hint).not.toHaveTextContent(/ready/i);
    expect(screen.getByTestId('builder-save')).toBeEnabled();
    plan.read.mockResolvedValueOnce(plan.locks);
    fireEvent.click(screen.getByTestId('builder-golive'));
    await waitFor(() => expect(hint).toHaveClass('text-destructive'));
    expect(screen.queryByTestId('builder-golive-confirm')).not.toBeInTheDocument();
    // Upgraded since, in another tab: the next press reads the plan again and asks to confirm.
    plan.read.mockResolvedValueOnce(new Set());
    fireEvent.click(screen.getByTestId('builder-golive'));
    expect(await screen.findByTestId('builder-golive-confirm')).toBeInTheDocument();
    unmount();

    // Off, or on a plan that has it: ready as before.
    renderWithProviders(sheet({ ...email, emailOn: false }));
    expect(await screen.findByTestId('builder-hint')).toHaveTextContent(/ready/i);
  });

  it('go-live’s confirm promises no answers while the account is paused (AU-S1)', async () => {
    useOrganizationStore.setState({ organizationId: 'org_1' });
    try {
      const accountsKey = channelAccountQueryKeys.list('org_1');
      const queryClient = new QueryClient({
        defaultOptions: {
          queries: { retry: false, staleTime: Number.POSITIVE_INFINITY },
        },
      });
      const account = { id: 'cha_1', handle: 'nora.studio', status: 'connected' };
      queryClient.setQueryData(accountsKey, [{ ...account, isPaused: true }]);
      renderWithProviders(
        <BuilderSheet
          detail={null}
          initialValues={testValues('dm_keyword', { name: 'Guide', keywords: ['guide'] })}
          channelAccountId="cha_1"
          handle={null}
          isCopy={false}
          canWrite
          onClose={vi.fn()}
          onSaved={vi.fn()}
          onDiscardCopy={vi.fn()}
        />,
        { queryClient },
      );
      // The button's tip says so too.
      const goLive = await screen.findByTestId('builder-golive');
      expect(goLive.title).toMatch(/^@nora\.studio is paused\./);
      fireEvent.click(goLive);
      const promise = 'It starts answering real people straight away.';
      expect(await screen.findByText(/^@nora\.studio is paused\./)).toBeInTheDocument();
      expect(screen.queryByText(promise)).not.toBeInTheDocument();
      // Resumed: the promise holds again, without a reload.
      act(() => queryClient.setQueryData(accountsKey, [{ ...account, isPaused: false }]));
      expect(await screen.findByText(promise)).toBeInTheDocument();
      expect(goLive.title).toBe('Start answering real people');
    } finally {
      useOrganizationStore.setState({ organizationId: null });
    }
  });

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
            stoppedReason: null,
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
    const own = 'My guide! Tap the button below to open it.';
    fireEvent.change(screen.getByTestId('builder-message-text-0'), {
      target: { value: own },
    });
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
    expect(screen.getByTestId('builder-message-text-0')).toHaveValue(own);
    fireEvent.click(screen.getByTestId('builder-golive'));
    expect(await screen.findByTestId('builder-golive-confirm')).toBeInTheDocument();
  });

  it('asks for the link the ready-made hello promises and opens its box from Go live (#24)', async () => {
    const own = { kind: 'text' as const, id: 'm', text: 'My own words', waitMinutes: 0 };
    renderWithProviders(
      <BuilderSheet
        detail={null}
        initialValues={testValues('comment', {
          name: 'Guide',
          keywords: ['guide'],
          helloText: "Hey there!\nTap below and I'll send the link in a sec ✨",
          messages: [{ ...own, links: [] }],
        })}
        channelAccountId="cha_1"
        handle={null}
        isCopy={false}
        canWrite
        onClose={vi.fn()}
        onSaved={vi.fn()}
        onDiscardCopy={vi.fn()}
      />,
    );
    expect(await screen.findByTestId('builder-hint')).toHaveTextContent(
      "Your hello promises a link. Add your link to a message, or change the hello's text and button.",
    );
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
      expect(screen.getByTestId('builder-hint')).not.toHaveTextContent('promises a link'),
    );
    fireEvent.click(screen.getByTestId('builder-golive'));
    expect(await screen.findByTestId('builder-golive-confirm')).toBeInTheDocument();
  });

  /** The comments goal's draft as onboarding stores it: one plain text message, and its hello. */
  const openOnboardingDraft = (steps: Record<string, unknown>) => {
    const detail = detailFromWire({
      id: 'aut_1',
      name: 'Send a link when they comment',
      status: 'draft',
      trigger_type: 'comment',
      channel_account_id: 'cha_1',
      keyword_match: 'contains',
      keywords: ['link'],
      target_scope: 'any',
      target_instagram_media_id: null,
      target_instagram_story_id: null,
      target_starts_at: null,
      target_ends_at: null,
      active_starts_at: null,
      active_ends_at: null,
      starter_questions: [],
      ref_code: null,
      link_url: null,
      is_public_reply_enabled: false,
      public_reply_texts: [],
      is_public_reply_mention_enabled: false,
      is_reply_like_person_enabled: false,
      is_hide_comment_after_direct_message_enabled: false,
      updated_at: '2026-12-01T00:00:00Z',
      updated_by_user_id: null,
      steps: {
        ...steps,
        messages: [
          {
            kind: 'text',
            wait_minutes: 0,
            text: "Here's the link you asked for! Tap below.",
          },
        ],
      },
    });
    renderWithProviders(
      <BuilderSheet
        detail={detail}
        initialValues={detail.values}
        channelAccountId="cha_1"
        isCopy={false}
        canWrite
        onClose={vi.fn()}
        onSaved={vi.fn()}
        onDiscardCopy={vi.fn()}
      />,
    );
  };
  const addTheLinkAndGoLive = async () => {
    fireEvent.click(screen.getByTestId('builder-golive'));
    fireEvent.change(await screen.findByTestId('builder-link-title'), {
      target: { value: 'Open the link' },
    });
    fireEvent.change(screen.getByTestId('builder-link-url'), {
      target: { value: 'https://a.com/guide' },
    });
    fireEvent.click(screen.getByTestId('builder-link-save'));
    await waitFor(() =>
      expect(screen.queryByTestId('builder-link-title')).not.toBeInTheDocument(),
    );
    fireEvent.click(screen.getByTestId('builder-golive'));
    expect(await screen.findByTestId('builder-golive-confirm')).toBeInTheDocument();
  };

  it('opens the link box on the first Go live of an onboarding draft (#16)', async () => {
    openOnboardingDraft({
      hello: {
        on: true,
        versions: [
          {
            text: 'Hey there!',
            buttons: [{ title: 'Send me the link', action: 'next' }],
          },
        ],
      },
    });
    expect(await screen.findByTestId('builder-hint')).toHaveTextContent(
      'Add your link to message 1',
    );
    await addTheLinkAndGoLive();
  });

  it('finishes an onboarding draft stored without a hello: turn it on, then the link (#16)', async () => {
    openOnboardingDraft({});
    const hint = await screen.findByTestId('builder-hint');
    expect(hint).toHaveTextContent('Message 1 promises a button. Change its words');
    fireEvent.click(screen.getByTestId('builder-hello-switch'));
    expect(screen.getByTestId('builder-hint')).toHaveTextContent(
      'Add your link to message 1',
    );
    await addTheLinkAndGoLive();
  });
});
