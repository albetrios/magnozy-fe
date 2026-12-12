import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import i18n from '@/lib/i18n/i18n.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
  SETTINGS_SECTION_HEADING_KEYS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { SettingsSectionContext } from '@/shared/components/SettingsModal/settings-section-context.ts';

/** The copy as the bundle renders it — never the English literal. */
const copy = (key: string, values?: Record<string, unknown>) =>
  i18n.t(key, { ns: SETTINGS_NS, lng: 'en', ...values });

const { detailHandle } = vi.hoisted(() => ({
  detailHandle: { value: '@studio' as string | null },
}));

vi.mock('@/shared/hooks/useMeContext/index.ts', () => ({
  useMeContext: () => ({ data: { activeOrganization: { name: 'Acme' } } }),
}));
// The list and the detail page have their own suites; here only the switch between them.
vi.mock(
  '@/shared/components/SettingsModal/organization/connected-accounts/ConnectedAccountsList.tsx',
  () => ({ ConnectedAccountsList: () => <div data-testid="connected-list-stub" /> }),
);
vi.mock(
  '@/shared/components/SettingsModal/organization/connected-accounts/ConnectedAccountDetail.tsx',
  () => ({
    ConnectedAccountDetail: ({
      id,
      renderHeader,
    }: {
      id: string;
      renderHeader: (handle: string | null) => ReactNode;
    }) => (
      <div data-testid="connected-detail-stub" data-id={id}>
        {renderHeader(detailHandle.value)}
      </div>
    ),
  }),
);

import { OrganizationConnectedAccountsPanel } from './OrganizationConnectedAccountsPanel.tsx';

function renderPanel(detail?: string) {
  return render(
    <SettingsSectionContext
      value={{ scope: 'organization', section: 'connected-accounts', detail }}
    >
      <OrganizationConnectedAccountsPanel />
    </SettingsSectionContext>,
  );
}

beforeEach(() => {
  detailHandle.value = '@studio';
});

describe('OrganizationConnectedAccountsPanel', () => {
  it('shows the list under the section heading', async () => {
    const { container } = renderPanel();
    expect(screen.getByTestId('settings-section-connected-accounts')).toBeInTheDocument();
    expect(screen.getByTestId('connected-list-stub')).toBeInTheDocument();
    expect(screen.queryByTestId('connected-account-detail')).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: copy(SETTINGS_SECTION_HEADING_KEYS['connected-accounts'].title),
      }),
    ).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("shows one account's page when the hash names it", () => {
    renderPanel('acc_1');
    expect(screen.queryByTestId('connected-list-stub')).not.toBeInTheDocument();
    expect(screen.getByTestId('connected-detail-stub')).toHaveAttribute(
      'data-id',
      'acc_1',
    );
    expect(screen.getByRole('heading', { name: '@studio' })).toBeInTheDocument();
    expect(
      screen.getByText(
        copy(SETTINGS_KEYS.panels.connectedAccounts.detail.desc, { workspace: 'Acme' }),
      ),
    ).toBeInTheDocument();
  });

  it('titles the detail page generically until the handle loads', () => {
    detailHandle.value = null;
    renderPanel('acc_1');
    expect(
      screen.getByRole('heading', { name: copy(SETTINGS_KEYS.frame.eyebrowDetail) }),
    ).toBeInTheDocument();
  });
});
