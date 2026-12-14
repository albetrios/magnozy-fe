import { act, render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { useEditorAccess } from './useEditorAccess.ts';

const navigate = vi.fn();
const { info } = vi.hoisted(() => ({ info: vi.fn() }));

vi.mock('@tanstack/react-router', () => ({
  useParams: () => ({ organizationSlug: 'acme' }),
  useRouter: () => ({ navigate }),
  useSearch: () => ({}),
  useRouterState: () => '/organization/acme/broadcasts/create',
}));
vi.mock('@/shared/hooks/useCan/index.ts', () => ({ useCan: () => false }));
vi.mock('@/shared/notify/index.ts', () => ({ notify: { info } }));

function Probe() {
  useEditorAccess();
  return null;
}

describe('useEditorAccess', () => {
  beforeEach(() => {
    navigate.mockReset();
    info.mockReset();
  });

  it('turns a viewer back to the list with a toast', async () => {
    useOrganizationStore.setState({ permissionsResolved: true });
    await act(async () => {
      render(<Probe />);
    });
    expect(info).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith({
      href: '/organization/acme/broadcasts',
      replace: true,
    });
  });

  it('waits for the permissions', async () => {
    useOrganizationStore.setState({ permissionsResolved: false });
    await act(async () => {
      render(<Probe />);
    });
    expect(navigate).not.toHaveBeenCalled();
  });
});
