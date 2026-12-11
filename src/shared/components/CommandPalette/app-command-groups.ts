import { useTranslation } from 'react-i18next';

import type { AppNavEntry } from '@/shared/hooks/useAppNav/index.ts';

import {
  COMMAND_MENU_KEYS,
  COMMAND_MENU_LIMITS,
  COMMAND_MENU_NS,
} from './command-palette.constants.ts';
import {
  type CommandRow,
  type CommandRowGroup,
  matchesCommandQuery,
} from './command-palette-model.ts';

/** Where a "Go to" row navigates: a section's route, with the organization in its params. */
export interface AppCommandNavigation {
  to: string;
  params: { organizationSlug: string };
}

/** The organization half of the command menu. */
export interface AppCommandGroups {
  /** Go to — when it has rows. */
  groups: CommandRowGroup[];
}

/** What a personal workspace offers: no organization pages at all. */
export const NO_APP_COMMANDS: AppCommandGroups = { groups: [] };

/**
 * The command menu's organization group: once typing, "Go to" lists the nav's
 * sections (`useAppNav` — module- and permission-aware) that match the query.
 * Only an organization's menu calls it.
 *
 * @param navEntries The primary nav — the sections the member can reach.
 * @param go Closes the menu and navigates.
 */
export function useAppCommandGroups({
  query,
  organizationSlug,
  navEntries,
  go,
}: {
  query: string;
  organizationSlug: string;
  navEntries: readonly AppNavEntry[];
  go: (navigation: AppCommandNavigation) => void;
}): AppCommandGroups {
  const { t } = useTranslation(COMMAND_MENU_NS);
  const typed = query.trim();
  const goToRows: CommandRow[] = typed
    ? navEntries
        .map((entry) => ({
          value: `go-to:${entry.id}`,
          label: t(entry.labelKey, { ns: entry.labelNs }),
          sub: t(COMMAND_MENU_KEYS.screen),
          icon: entry.icon,
          testId: `command-palette-go-to-${entry.id}`,
          onSelect: () => go({ to: entry.to, params: { organizationSlug } }),
        }))
        .filter((row) => matchesCommandQuery(row.label, undefined, typed))
        .slice(0, COMMAND_MENU_LIMITS.goTo)
    : [];
  const groups: CommandRowGroup[] = [
    { id: 'go-to', heading: t(COMMAND_MENU_KEYS.groups.goTo), rows: goToRows },
  ];
  return { groups: groups.filter((group) => group.rows.length > 0) };
}
