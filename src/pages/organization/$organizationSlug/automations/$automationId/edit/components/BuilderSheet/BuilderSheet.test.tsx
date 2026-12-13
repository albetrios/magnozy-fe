import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { startOptionOf } from '../../../../shared/start-catalog.ts';
import { valuesFromSeed } from '../../edit.mapping.ts';
import { BuilderSheet } from './BuilderSheet.tsx';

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
});
