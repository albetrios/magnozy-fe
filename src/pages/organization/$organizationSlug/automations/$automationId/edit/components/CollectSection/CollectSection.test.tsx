import { fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import type { PlanLockableFeature } from '../../../../shared/plan-locks.ts';
import { testValues } from '../BuilderSections/builder-test-values.ts';
import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { CollectSection } from './CollectSection.tsx';

const plan = vi.hoisted(() => ({ locks: new Set<PlanLockableFeature>() }));
vi.mock('../../../../shared/hooks/usePlanLocks/index.ts', () => ({
  usePlanLocks: () => plan.locks,
}));

const CREATOR_NOTE = 'On the Creator plan. Upgrade in Billing to switch it on.';

describe('CollectSection', () => {
  beforeEach(() => {
    plan.locks = new Set();
  });

  it('shows the phone wordings once phone is on', async () => {
    renderWithProviders(
      <BuilderTestForm values={testValues('comment', { phoneOn: false })}>
        <CollectSection />
      </BuilderTestForm>,
    );
    fireEvent.click(await screen.findByTestId('builder-phone-switch'));
    expect(await screen.findByTestId('builder-phone-wordings')).toBeInTheDocument();
  });

  it('draws email and phone as two option cards, as in the prototype', async () => {
    renderWithProviders(
      <BuilderTestForm values={testValues('comment', { emailOn: true, phoneOn: false })}>
        <CollectSection />
      </BuilderTestForm>,
    );
    expect(
      await screen.findByRole('region', { name: 'Ask for their email' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: 'Ask for their phone number' }),
    ).toHaveAttribute('data-testid', 'builder-section-collect-phone');
    expect(screen.getByTestId('builder-email-wordings')).toBeInTheDocument();
    expect(screen.queryByTestId('builder-phone-wordings')).not.toBeInTheDocument();
  });

  describe('on a plan without the part (#39)', () => {
    it('marks email "Creator" with the upgrade note, and it cannot be switched on', async () => {
      plan.locks = new Set(['email_ask']);
      renderWithProviders(
        <BuilderTestForm
          values={testValues('comment', { emailOn: false, phoneOn: false })}
        >
          <CollectSection />
        </BuilderTestForm>,
      );
      expect(await screen.findByTestId('builder-email-creator')).toHaveTextContent(
        'Creator',
      );
      const note = screen.getByTestId('builder-email-creator-note');
      expect(note).toHaveTextContent(CREATOR_NOTE);
      const toggle = screen.getByTestId('builder-email-switch');
      expect(toggle).toBeDisabled();
      expect(toggle).toHaveAccessibleDescription(CREATOR_NOTE);
      fireEvent.click(toggle);
      expect(toggle).toHaveAttribute('aria-checked', 'false');
      expect(screen.queryByTestId('builder-email-wordings')).not.toBeInTheDocument();
      // Phone is on the plan: no pill, its switch works.
      expect(screen.queryByTestId('builder-phone-creator')).not.toBeInTheDocument();
      expect(screen.getByTestId('builder-phone-switch')).toBeEnabled();
    });

    it('lets a draft that already asks for email turn it off, never back on', async () => {
      plan.locks = new Set(['email_ask', 'phone_ask']);
      renderWithProviders(
        <BuilderTestForm
          values={testValues('comment', { emailOn: true, phoneOn: false })}
        >
          <CollectSection />
        </BuilderTestForm>,
      );
      const toggle = await screen.findByTestId('builder-email-switch');
      expect(toggle).toBeEnabled();
      expect(screen.getByTestId('builder-email-creator')).toBeInTheDocument();
      fireEvent.click(toggle);
      expect(toggle).toHaveAttribute('aria-checked', 'false');
      expect(toggle).toBeDisabled();
      expect(screen.getByTestId('builder-phone-creator')).toBeInTheDocument();
      expect(screen.getByTestId('builder-phone-switch')).toBeDisabled();
    });

    it('draws nothing new on a plan that has both parts', async () => {
      renderWithProviders(
        <BuilderTestForm
          values={testValues('comment', { emailOn: false, phoneOn: false })}
        >
          <CollectSection />
        </BuilderTestForm>,
      );
      const toggle = await screen.findByTestId('builder-email-switch');
      expect(toggle).toBeEnabled();
      expect(toggle).not.toHaveAttribute('aria-describedby');
      expect(screen.queryByTestId('builder-email-creator')).not.toBeInTheDocument();
      expect(screen.queryByTestId('builder-email-creator-note')).not.toBeInTheDocument();
    });
  });
});
