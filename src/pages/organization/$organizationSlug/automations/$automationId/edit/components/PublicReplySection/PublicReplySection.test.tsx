import { fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import type { PlanLockableFeature } from '../../../../shared/plan-locks.ts';
import { testValues } from '../BuilderSections/builder-test-values.ts';
import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { PublicReplySection } from './PublicReplySection.tsx';

const plan = vi.hoisted(() => ({ locks: new Set<PlanLockableFeature>() }));
vi.mock('../../../../shared/hooks/usePlanLocks/index.ts', () => ({
  usePlanLocks: () => plan.locks,
}));

const CREATOR_NOTE = 'On the Creator plan. Upgrade in Billing to switch it on.';

describe('PublicReplySection', () => {
  beforeEach(() => {
    plan.locks = new Set();
  });

  it('hides the lines when switched off', async () => {
    renderWithProviders(
      <BuilderTestForm values={testValues('comment', { publicReplyOn: true })}>
        <PublicReplySection />
      </BuilderTestForm>,
    );
    expect(await screen.findByTestId('builder-public-replies')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('builder-public-reply-switch'));
    expect(screen.queryByTestId('builder-public-replies')).not.toBeInTheDocument();
  });

  describe('"Reply like a person" on a plan without it (#39)', () => {
    it('is marked "Creator" with the upgrade note, and cannot be switched on', async () => {
      plan.locks = new Set(['reply_like_person']);
      renderWithProviders(
        <BuilderTestForm
          values={testValues('comment', { publicReplyOn: true, humanOn: false })}
        >
          <PublicReplySection />
        </BuilderTestForm>,
      );
      expect(await screen.findByTestId('builder-human-creator')).toHaveTextContent(
        'Creator',
      );
      expect(screen.getByTestId('builder-human-creator-note')).toHaveTextContent(
        CREATOR_NOTE,
      );
      const toggle = screen.getByTestId('builder-human');
      expect(toggle).toBeDisabled();
      expect(toggle).toHaveAccessibleDescription(CREATOR_NOTE);
    });

    it('lets a draft that already has it on turn it off, never back on', async () => {
      plan.locks = new Set(['reply_like_person']);
      renderWithProviders(
        <BuilderTestForm
          values={testValues('comment', { publicReplyOn: true, humanOn: true })}
        >
          <PublicReplySection />
        </BuilderTestForm>,
      );
      const toggle = await screen.findByTestId('builder-human');
      expect(toggle).toBeEnabled();
      fireEvent.click(toggle);
      expect(toggle).toHaveAttribute('aria-checked', 'false');
      expect(toggle).toBeDisabled();
    });

    it('stays as it was on a plan that has it', async () => {
      renderWithProviders(
        <BuilderTestForm
          values={testValues('comment', { publicReplyOn: true, humanOn: false })}
        >
          <PublicReplySection />
        </BuilderTestForm>,
      );
      const toggle = await screen.findByTestId('builder-human');
      expect(toggle).toBeEnabled();
      expect(screen.queryByTestId('builder-human-creator')).not.toBeInTheDocument();
      expect(screen.queryByTestId('builder-human-creator-note')).not.toBeInTheDocument();
    });
  });
});
