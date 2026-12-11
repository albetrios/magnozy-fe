import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import type { UseSignInWorkspaceResult } from '@/shared/hooks/useSignInWorkspace/index.ts';
import type { MyOrganizationSummary } from '@/shared/tenancy/my-organization-summaries.ts';

import { SignInWorkspaceCard } from './SignInWorkspaceCard.tsx';

function workspace(id: string, name: string, slug: string): MyOrganizationSummary {
  return {
    id,
    name,
    slug,
    type: 'TEAM',
    status: 'ACTIVE',
    logoUrl: null,
    createdAt: '2026-10-01T00:00:00.000Z',
    updatedAt: '2026-10-01T00:00:00.000Z',
    isActive: false,
  };
}

const hook = vi.hoisted(() => ({
  value: undefined as unknown as UseSignInWorkspaceResult,
  choose: vi.fn(),
}));
vi.mock('@/shared/hooks/useSignInWorkspace/index.ts', () => ({
  useSignInWorkspace: () => hook.value,
}));

const WORKSPACES = [
  workspace('org_acme', 'Acme Workspace', 'acme-workspace'),
  workspace('org_demo', 'Demo Organization', 'demo-org'),
];

function withHook(overrides: Partial<UseSignInWorkspaceResult>) {
  hook.value = {
    organizations: WORKSPACES,
    pinnedId: null,
    canChoose: true,
    choose: hook.choose,
    ...overrides,
  };
}

describe('SignInWorkspaceCard — the workspace that opens at sign-in', () => {
  beforeEach(() => {
    hook.choose.mockReset();
    withHook({});
  });

  it('offers the workspace used last and each workspace, with automatic chosen by default', () => {
    render(<SignInWorkspaceCard />);

    expect(
      screen.getByRole('radiogroup', { name: 'Workspace at sign-in' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('radio', { name: /The workspace I used last/ }),
    ).toBeChecked();
    expect(screen.getByRole('radio', { name: /Acme Workspace/ })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: /Demo Organization/ })).not.toBeChecked();
  });

  it('shows the pinned workspace as chosen', () => {
    withHook({ pinnedId: 'org_demo' });
    render(<SignInWorkspaceCard />);

    expect(screen.getByTestId('sign-in-workspace-option-demo-org')).toHaveAttribute(
      'data-state',
      'checked',
    );
    expect(
      screen.getByRole('radio', { name: /The workspace I used last/ }),
    ).not.toBeChecked();
  });

  it('pins a workspace, and goes back to automatic, on select', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<SignInWorkspaceCard />);

    await user.click(screen.getByTestId('sign-in-workspace-option-acme-workspace'));
    expect(hook.choose).toHaveBeenLastCalledWith('org_acme');

    withHook({ pinnedId: 'org_acme' });
    rerender(<SignInWorkspaceCard />);
    await user.click(screen.getByTestId('sign-in-workspace-option-automatic'));
    expect(hook.choose).toHaveBeenLastCalledWith(null);
  });

  it('renders nothing when there is nothing to choose', () => {
    withHook({ canChoose: false, organizations: WORKSPACES.slice(0, 1) });
    const { container } = render(<SignInWorkspaceCard />);

    expect(container).toBeEmptyDOMElement();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<SignInWorkspaceCard />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
