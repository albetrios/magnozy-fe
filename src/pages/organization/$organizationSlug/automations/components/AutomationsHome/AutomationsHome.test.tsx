import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import type { AutomationRow } from '../../shared/automation-contracts.ts';
import { AutomationsHome } from './AutomationsHome.tsx';

const row: AutomationRow = {
  id: 'aut_1',
  name: 'Send the guide',
  status: 'live',
  triggerType: 'comment',
  answersAnything: false,
  health: 'healthy',
  stoppedReason: null,
  hasWindow: false,
  runsStarted: 3,
  tappedPercent: null,
  lastTriggeredAt: null,
  updatedAt: '2026-12-12T00:00:00Z',
  createdAt: '2026-12-12T00:00:00Z',
};

vi.mock('../../shared/automation-api.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  listAutomations: vi.fn(async () => [row]),
  listHealthProblems: vi.fn(async () => []),
}));

describe('AutomationsHome', () => {
  it('lists the account automations', async () => {
    renderWithProviders(
      <AutomationsHome
        account={{
          id: 'cha_1',
          handle: 'nora.studio',
          status: 'connected',
          connectionId: 'chc_1',
        }}
        base="/organization/acme"
        access={{ canCreate: true, canWrite: true, canDelete: true }}
      />,
    );
    expect(await screen.findByTestId('automations-row-aut_1')).toBeInTheDocument();
  });
});
