import type { AppNav } from '@/shared/hooks/useAppNav/index.ts';
import { Zap } from '@/shared/icons/index.ts';

/**
 * A nav holding one section — Automations, the org home (D69) — for shell and ⌘K tests that
 * mock `useAppNav` (its own suite covers how the nav is built).
 */
export const AUTOMATIONS_ONLY_NAV: AppNav = {
  isResolved: true,
  entries: [
    {
      id: 'automations',
      to: '/organization/$organizationSlug/automations',
      section: 'automations',
      icon: Zap,
      labelNs: 'app',
      labelKey: 'sections.automations.label',
    },
  ],
};
