import { useRouterState } from '@tanstack/react-router';
import { useMemo } from 'react';

import type { Tone } from '@/shared/api/app/app-schema.ts';
import { appSectionForPath } from '@/shared/app/app-sections.ts';
import { SECTION_TONES } from '@/shared/app/app-tones.ts';
import type { AppNavEntry } from '@/shared/hooks/useAppNav/index.ts';

/** How many destinations the top nav and the dock hold (launch KICKOFF §3.2). */
export const SHELL_NAV_SIZE = 4;

/** A nav entry as the shell draws it: with its tone. */
export interface ShellNavEntry extends AppNavEntry {
  tone: Tone;
}

/** What the top nav and the dock draw: up to four items and the one the URL is in. */
export interface ShellNav {
  items: ShellNavEntry[];
  current: ShellNavEntry | null;
}

/** Pure: the shell's items (the first four, in nav order) and the current one by URL. */
export function shellNavModel(
  navItems: readonly AppNavEntry[],
  pathname: string,
): ShellNav {
  const items = navItems
    .slice(0, SHELL_NAV_SIZE)
    .map((entry) => ({ ...entry, tone: SECTION_TONES[entry.section] }));
  const section = appSectionForPath(pathname);
  return { items, current: items.find((entry) => entry.section === section) ?? null };
}

/** The shell's nav model for the current URL. */
export function useShellNav(navItems: readonly AppNavEntry[]): ShellNav {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  return useMemo(() => shellNavModel(navItems, pathname), [navItems, pathname]);
}
