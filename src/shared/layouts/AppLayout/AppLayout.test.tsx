import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';

vi.mock('@/shared/hooks/useAppNav/index.ts', async () => {
  const { AUTOMATIONS_ONLY_NAV } = await import('@/tests/utils/app-nav-fixture.ts');
  return { useAppNav: () => AUTOMATIONS_ONLY_NAV };
});
vi.mock('@/core/http/fetch-client.ts', () => ({
  apiClient: {
    get: vi.fn(async () => ({ data: [] })),
    post: vi.fn(),
  },
}));
vi.mock('@/shared/components/OrganizationSwitcher/index.ts', () => ({
  useOrganizationSwitch: () => ({ switchingId: null, selectOrg: vi.fn() }),
}));
vi.mock('@/shared/hooks/useMeContext/index.ts', () => ({
  useMeContext: () => ({ data: undefined }),
  meContextQueryKey: ['auth', 'me-context'],
}));

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { Component as AppLayout } from './AppLayout.tsx';

const { topNavMock } = vi.hoisted(() => ({
  topNavMock: vi.fn(),
}));
// Swapped so a render throw can be injected into the shell. The top nav is
// deliberately a surface with NO boundary of its own — a throw there reaches
// the shell boundary this file is about.
vi.mock('@/shared/layouts/AppLayout/components/TopNav/index.ts', () => ({
  TopNav: () => topNavMock() as unknown,
}));

describe('AppLayout', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    topNavMock.mockReturnValue(null);
  });

  it('mounts the top bar — the one shell — with its header, main region and dock', async () => {
    const { findByTestId, queryByTestId, container } = renderWithProviders(<AppLayout />);

    expect(await findByTestId('app-layout')).toBeInTheDocument();
    expect(await findByTestId('header')).toBeInTheDocument();
    expect(await findByTestId('main-content')).toBeInTheDocument();
    expect(await findByTestId('mobile-bottom-bar')).toBeInTheDocument();
    expect(container.querySelector('[data-shell="top-bar"]')).not.toBeNull();
    // No sidebar on any viewport (`shell.md`).
    expect(queryByTestId('sidebar')).not.toBeInTheDocument();
  });

  it('exposes the search, the bell and the You menu (D1–D3)', async () => {
    const { findByTestId } = renderWithProviders(<AppLayout />);

    expect(await findByTestId('search-trigger')).toBeInTheDocument();
    expect(await findByTestId('notification-bell')).toBeInTheDocument();
    expect(await findByTestId('user-menu-trigger')).toBeInTheDocument();
    expect(await findByTestId('identity-button')).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container, findByTestId } = renderWithProviders(<AppLayout />);
    await findByTestId('header');

    // The header nav and the phone dock are both "Main"; CSS shows one
    // of them at any width, which jsdom does not apply.
    const results = await axe(container, {
      rules: { 'landmark-unique': { enabled: false } },
    });
    expect(results).toHaveNoViolations();
  });

  describe('SHELL-1 — a crashing shell stays inside the shell', () => {
    let consoleError: ReturnType<typeof vi.spyOn>;
    beforeEach(() => {
      consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    });
    afterEach(() => {
      consoleError.mockRestore();
    });

    it('contains a shell throw and keeps the layout container mounted', async () => {
      // A throw from inside the shell, in a block that has no boundary of its
      // own — without the shell boundary it reaches the route boundary and
      // replaces the entire authenticated application.
      topNavMock.mockImplementation(() => {
        throw new Error('app shell exploded');
      });

      const { findByTestId } = renderWithProviders(<AppLayout />);

      expect(await findByTestId('app-shell-error')).toBeInTheDocument();
      expect(await findByTestId('app-layout')).toBeInTheDocument();
    });

    it('rebuilds the shell on Retry once the cause is gone', async () => {
      const user = userEvent.setup();
      topNavMock.mockImplementation(() => {
        throw new Error('app shell exploded');
      });
      const { findByTestId, findByRole, queryByTestId } = renderWithProviders(
        <AppLayout />,
      );
      await findByTestId('app-shell-error');

      topNavMock.mockReset();
      topNavMock.mockReturnValue(null);
      await user.click(await findByRole('button', { name: 'Retry' }));

      expect(await findByTestId('header')).toBeInTheDocument();
      expect(queryByTestId('app-shell-error')).not.toBeInTheDocument();
    });
  });
});
