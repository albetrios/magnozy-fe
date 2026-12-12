import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import i18n from '@/lib/i18n/i18n.ts';

import { SETTINGS_KEYS, SETTINGS_NS } from './settings.constants.ts';
import { SettingsSectionContext } from './settings-section-context.ts';
import { SectionHeader, SettingsSectionHeader } from './SettingsPanelShell.tsx';

/** The copy as the bundle renders it — never the English literal. */
const copy = (key: string, values?: Record<string, unknown>) =>
  i18n.t(key, { ns: SETTINGS_NS, lng: 'en', ...values });

const { useMeContextMock } = vi.hoisted(() => ({ useMeContextMock: vi.fn() }));

vi.mock('@/shared/hooks/useMeContext/index.ts', () => ({
  useMeContext: useMeContextMock,
  meContextQueryKey: ['auth', 'me-context'],
}));

function inWorkspace(name: string | undefined) {
  useMeContextMock.mockReturnValue({
    data: name ? { activeOrganization: { name, type: 'TEAM' } } : undefined,
  });
}

describe('SectionHeader', () => {
  beforeEach(() => inWorkspace('Acme'));

  it('renders title, description, and meta', () => {
    render(<SectionHeader title="Profile" description="Your details" meta="80%" />);
    expect(screen.getByRole('heading', { name: 'Profile' })).toBeInTheDocument();
    expect(screen.getByText('Your details')).toBeInTheDocument();
    expect(screen.getByText('80%')).toBeInTheDocument();
  });

  it('leaves out the sub line and meta when none is given', () => {
    render(<SectionHeader title="Profile" />);
    const header = screen.getByTestId('settings-section-header');
    // Eyebrow + title only.
    expect(header.querySelectorAll('p')).toHaveLength(1);
  });

  // The drop heads every page with a DM Mono eyebrow naming the scope (H:2502–2506).
  it('names the "You" scope in the eyebrow above the title', () => {
    render(
      <SettingsSectionContext value={{ scope: 'account', section: 'security' }}>
        <SectionHeader title="Security" />
      </SettingsSectionContext>,
    );
    const eyebrow = screen.getByText(copy(SETTINGS_KEYS.frame.eyebrowAccount));
    expect(eyebrow).toHaveClass('font-mono', 'uppercase');
    // The eyebrow comes before the title.
    expect(
      eyebrow.compareDocumentPosition(screen.getByRole('heading', { name: 'Security' })) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('names the active workspace in a Workspace page’s eyebrow', () => {
    render(
      <SettingsSectionContext value={{ scope: 'organization', section: 'general' }}>
        <SectionHeader title="General" />
      </SettingsSectionContext>,
    );
    expect(
      screen.getByText(
        copy(SETTINGS_KEYS.frame.eyebrowOrganization, { workspace: 'Acme' }),
      ),
    ).toBeInTheDocument();
  });

  it('falls back to a neutral workspace name while me/context loads', () => {
    inWorkspace(undefined);
    render(
      <SettingsSectionContext value={{ scope: 'organization', section: 'general' }}>
        <SectionHeader title="General" />
      </SettingsSectionContext>,
    );
    expect(
      screen.getByText(
        copy(SETTINGS_KEYS.frame.eyebrowOrganization, {
          workspace: copy(SETTINGS_KEYS.frame.workspaceFallback),
        }),
      ),
    ).toBeInTheDocument();
  });

  it('takes an eyebrow override (the connected-account page)', () => {
    render(
      <SettingsSectionContext
        value={{ scope: 'organization', section: 'connected-accounts' }}
      >
        <SectionHeader title="@acme" eyebrow="Connected account" />
      </SettingsSectionContext>,
    );
    expect(screen.getByText('Connected account')).toBeInTheDocument();
    expect(
      screen.queryByText(
        copy(SETTINGS_KEYS.frame.eyebrowOrganization, { workspace: 'Acme' }),
      ),
    ).not.toBeInTheDocument();
  });

  it('is the page’s scrolling head in the display type, leaving room for the frame’s ×', () => {
    render(<SectionHeader title="Profile" />);
    const heading = screen.getByRole('heading', { level: 1, name: 'Profile' });
    expect(heading).toHaveClass('font-heading', 'font-extrabold', 'text-[1.75rem]');
    const header = heading.closest('header');
    // It scrolls with the page — the frame owns the close button and the back bar.
    expect(header?.className ?? '').not.toMatch(/\bsticky\b/);
    expect(header).toHaveClass('pe-12', 'max-md:pe-0');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <SettingsSectionContext value={{ scope: 'account', section: 'profile' }}>
        <SectionHeader title="Profile" description="Your details" meta="80% complete" />
      </SettingsSectionContext>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('SettingsSectionHeader', () => {
  beforeEach(() => inWorkspace('Acme'));

  it.each([
    ['profile', SETTINGS_KEYS.panels.profile],
    ['account', SETTINGS_KEYS.panels.account],
    ['notifications', SETTINGS_KEYS.panels.notifications],
    ['sessions', SETTINGS_KEYS.panels.sessions],
    ['appearance', SETTINGS_KEYS.panels.appearance],
    ['general', SETTINGS_KEYS.panels.general],
    ['members', SETTINGS_KEYS.panels.members],
    ['roles', SETTINGS_KEYS.panels.roles],
    ['billing', SETTINGS_KEYS.panels.billing],
    ['api-keys', SETTINGS_KEYS.panels.integrations],
    ['audit-log', SETTINGS_KEYS.panels.auditLog],
    ['connected-accounts', SETTINGS_KEYS.panels.connectedAccounts],
  ] as const)('draws the %s section’s own title and sub line', (section, keys) => {
    render(<SettingsSectionHeader section={section} />);
    expect(screen.getByRole('heading', { name: copy(keys.title) })).toBeInTheDocument();
    expect(
      screen.getByText(copy(keys.description, { workspace: 'Acme' })),
    ).toBeInTheDocument();
  });

  it('draws the security section’s own title and sub line', () => {
    render(<SettingsSectionHeader section="security" />);
    expect(
      screen.getByRole('heading', { name: copy(SETTINGS_KEYS.security.heading) }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(copy(SETTINGS_KEYS.security.description)),
    ).toBeInTheDocument();
  });

  it('names the workspace in a sub line that carries it', () => {
    render(<SettingsSectionHeader section="audit-log" />);
    expect(screen.getByText(/Acme/)).toBeInTheDocument();
  });

  it('takes title, sub line and eyebrow overrides over the section’s own', () => {
    render(
      <SettingsSectionHeader
        section="connected-accounts"
        title="@acme.studio"
        description="Connected 3 days ago"
        eyebrow="Connected account"
        meta="2 ad accounts"
      />,
    );
    expect(screen.getByRole('heading', { name: '@acme.studio' })).toBeInTheDocument();
    expect(screen.getByText('Connected 3 days ago')).toBeInTheDocument();
    expect(screen.getByText('Connected account')).toBeInTheDocument();
    expect(screen.getByText('2 ad accounts')).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', {
        name: copy(SETTINGS_KEYS.panels.connectedAccounts.title),
      }),
    ).not.toBeInTheDocument();
  });

  // Profile's completeness moved into the page's identity hero (L38); the head row
  // draws a meta only when its caller passes one.
  it('draws no meta for a section that has none', () => {
    render(<SettingsSectionHeader section="profile" />);
    expect(screen.queryByText(/complete/)).not.toBeInTheDocument();
  });
});
