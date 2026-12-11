import { useNavigate, useParams } from '@tanstack/react-router';
import { useCallback, useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { PICKER_KEYS, PICKER_NS } from '@/shared/components/Picker/picker.constants.ts';
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandList,
} from '@/shared/components/ui/command.tsx';
import { useAppNav } from '@/shared/hooks/useAppNav/index.ts';
import { useDeploymentFlags } from '@/shared/hooks/useDeploymentFlags/index.ts';
import { useMeContext } from '@/shared/hooks/useMeContext/index.ts';
import { Search } from '@/shared/icons/index.ts';
import { LAYOUT_KEYS, LAYOUT_NS } from '@/shared/layouts/layout.constants.ts';
import { useUIStore } from '@/shared/store/useUIStore/index.ts';

import {
  type AppCommandGroups,
  type AppCommandNavigation,
  NO_APP_COMMANDS,
  useAppCommandGroups,
} from './app-command-groups.ts';
import { COMMAND_MENU_KEYS, COMMAND_MENU_NS } from './command-palette.constants.ts';
import {
  COMMAND_SEARCH_CLASS,
  COMMAND_SEARCH_ICON_CLASS,
  COMMAND_SEARCH_MAX_LENGTH,
  COMMAND_SEARCH_ROW_CLASS,
  useCommandPaletteSearch,
} from './command-palette-context.ts';
import { isSelectionMove, useCommandSelection } from './command-palette-model.ts';
import { CommandPaletteFooter } from './CommandPaletteFooter.tsx';
import { CommandPaletteGroup } from './CommandPaletteGroup.tsx';
import { CommandPaletteKbd } from './CommandPaletteKbd.tsx';
import { CommandPaletteOrgGroup } from './CommandPaletteOrgGroup.tsx';
import { CommandPaletteShell } from './CommandPaletteShell.tsx';
import { usePlatformCommandGroups } from './platform-command-groups.ts';

/** The empty line: 32px 16px, centred, 13px muted. */
const EMPTY_CLASS = 'text-muted-foreground text-body px-4 py-8 text-center';

/**
 * Global command palette powered by cmdk.
 * Activated via Cmd+K (Mac) or Ctrl+K (Windows/Linux).
 */
export function CommandPalette() {
  const open = useUIStore((s) => s.commandPaletteOpen);
  if (!open) return null;
  return (
    <CommandPaletteShell>
      <CommandPaletteContent />
    </CommandPaletteShell>
  );
}

/**
 * Deferred command engine and results inside the persistent search shell.
 * Inside an organization its "Go to" group leads; a personal workspace lists
 * the platform rows alone.
 */
export function CommandPaletteContent() {
  const open = useUIStore((s) => s.commandPaletteOpen);
  const { organizationSlug = '' } = useParams({ strict: false });
  if (!open) return null;
  return organizationSlug ? (
    <OrganizationCommandMenu organizationSlug={organizationSlug} />
  ) : (
    <PersonalCommandMenu />
  );
}

/** Close the palette, then run a command — or navigate. */
function usePaletteCommands() {
  const setOpen = useUIStore((s) => s.setCommandPaletteOpen);
  const navigate = useNavigate();
  const runCommand = useCallback(
    (command: () => void) => {
      setOpen(false);
      command();
    },
    [setOpen],
  );
  const go = useCallback(
    (navigation: AppCommandNavigation) => runCommand(() => void navigate(navigation)),
    [navigate, runCommand],
  );
  return { runCommand, go };
}

function OrganizationCommandMenu({ organizationSlug }: { organizationSlug: string }) {
  const { query } = useCommandPaletteSearch();
  // The same entries as the shell's nav: manifest-driven and permission-aware.
  const { entries } = useAppNav();
  const { go } = usePaletteCommands();
  const appCommands = useAppCommandGroups({
    query,
    organizationSlug,
    navEntries: entries,
    go,
  });
  return <CommandMenu organizationSlug={organizationSlug} appCommands={appCommands} />;
}

function PersonalCommandMenu() {
  return <CommandMenu organizationSlug="" appCommands={NO_APP_COMMANDS} />;
}

/**
 * The menu itself. The organization's "Go to" group leads once something is
 * typed; the platform rows (settings, workspaces, shortcuts, theme, sign out)
 * follow — at once while nothing is typed.
 */
function CommandMenu({
  organizationSlug,
  appCommands,
}: {
  organizationSlug: string;
  appCommands: AppCommandGroups;
}) {
  const { t } = useTranslation(LAYOUT_NS);
  const { t: tMenu } = useTranslation(COMMAND_MENU_NS);
  const setOpen = useUIStore((s) => s.setCommandPaletteOpen);
  const navigate = useNavigate();
  const { query } = useCommandPaletteSearch();
  const { data: meContext } = useMeContext();
  const deploymentFlags = useDeploymentFlags();
  const { runCommand } = usePaletteCommands();
  const inOrganization = organizationSlug !== '';
  const platform = usePlatformCommandGroups({ query, runCommand });
  const selection = useCommandSelection(query, appCommands.groups[0]?.rows[0]?.value);
  const closePalette = useCallback(() => {
    setOpen(false);
  }, [setOpen]);

  const cp = LAYOUT_KEYS.app.commandPalette;
  const typed = query.trim();

  return (
    <Command
      // cmdk names its input through this label (an `aria-labelledby` that
      // outranks `aria-label`): the design's "Search".
      label={t(LAYOUT_KEYS.app.search)}
      shouldFilter={false}
      loop
      value={selection.value}
      onValueChange={selection.onValueChange}
      // Esc belongs to the shell's dialog — the top-most layer takes it.
      onKeyDown={(event) => {
        if (isSelectionMove(event)) selection.markMoved();
      }}
      className="flex min-h-0 flex-1 flex-col rounded-none bg-transparent"
    >
      <CommandPaletteInput />

      <CommandList
        label={inOrganization ? tMenu(COMMAND_MENU_KEYS.results) : undefined}
        onPointerMove={selection.markMoved}
        className="max-h-none min-h-0 flex-1 scroll-py-1.5 p-1.5"
      >
        <CommandEmpty data-testid="command-palette-empty" className={EMPTY_CLASS}>
          {t(cp.empty)}
        </CommandEmpty>

        {appCommands.groups.map((group) => (
          <CommandPaletteGroup key={group.id} group={group} />
        ))}

        {platform.leading.map((group) => (
          <CommandPaletteGroup key={group.id} group={group} />
        ))}
        {meContext ? (
          <CommandPaletteOrgGroup
            personalOrganizationsEnabled={deploymentFlags.personalOrganizations}
            heading={t(cp.groups.organizations)}
            currentOrganizationLabel={(name) => t(cp.currentOrganization, { name })}
            switchOrganizationLabel={(name) => t(cp.switchOrganization, { name })}
            closePalette={closePalette}
            navigate={navigate}
            query={typed}
          />
        ) : null}
        {platform.trailing.map((group) => (
          <CommandPaletteGroup key={group.id} group={group} />
        ))}
      </CommandList>

      {inOrganization ? <CommandPaletteFooter /> : null}
    </Command>
  );
}

/** The 52px input row: search mark · input ("Search or jump to…") · "esc". */
function CommandPaletteInput() {
  const { t } = useTranslation(LAYOUT_NS);
  const { t: tPicker } = useTranslation(PICKER_NS);
  const { query, setQuery, searchFocus, rememberFocus } = useCommandPaletteSearch();
  const inputRef = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (searchFocus.current.focused && input) {
      input.focus();
      if (searchFocus.current.start !== null) {
        input.setSelectionRange(searchFocus.current.start, searchFocus.current.end);
      }
    }
  }, [searchFocus]);

  return (
    <CommandInput
      wrapperClassName={COMMAND_SEARCH_ROW_CLASS}
      icon={<Search aria-hidden="true" className={COMMAND_SEARCH_ICON_CLASS} />}
      trailing={<CommandPaletteKbd>{tPicker(PICKER_KEYS.escKey)}</CommandPaletteKbd>}
      data-slot="input"
      data-testid="command-palette-search"
      placeholder={t(LAYOUT_KEYS.app.commandPalette.placeholder)}
      maxLength={COMMAND_SEARCH_MAX_LENGTH}
      className={COMMAND_SEARCH_CLASS}
      ref={inputRef}
      value={query}
      onValueChange={setQuery}
      onFocus={() => {
        rememberFocus(true);
      }}
      onBlur={() => {
        rememberFocus(false);
      }}
    />
  );
}
