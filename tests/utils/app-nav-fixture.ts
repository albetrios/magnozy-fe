import type { AppNav } from '@/shared/hooks/useAppNav/index.ts';
import { House } from '@/shared/icons/index.ts';

/**
 * A nav holding one section — Dashboard — for shell and ⌘K tests that mock `useAppNav`
 * (its own suite covers how the nav is built).
 */
export const DASHBOARD_ONLY_NAV: AppNav = {
  isResolved: true,
  entries: [
    {
      id: 'dashboard',
      to: '/organization/$organizationSlug/dashboard',
      section: 'dashboard',
      icon: House,
      labelNs: 'app',
      labelKey: 'sections.dashboard.label',
    },
  ],
};
