import { Link, useRouter } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { Plus } from '@/shared/icons/index.ts';
import {
  NavBadge,
  type NavCount,
} from '@/shared/layouts/AppLayout/components/NavBadge/index.ts';
import type { ShellNavCounts } from '@/shared/layouts/AppLayout/shell-counts.ts';
import type { ShellNav, ShellNavEntry } from '@/shared/layouts/AppLayout/shell-nav.ts';
import { LAYOUT_KEYS, LAYOUT_NS } from '@/shared/layouts/layout.constants.ts';
import { useUIStore } from '@/shared/store/useUIStore/index.ts';

import { type DockScroll, nextDockScroll } from './dock-compact.ts';

/** Compact on scroll: watches the shell's `<main>` (the scrolling region). */
function useDockCompact(): [boolean, () => void] {
  const [compact, setCompact] = useState(false);
  const state = useRef<DockScroll>({ compact: false, run: 0, lastY: 0 });
  useEffect(() => {
    const main = document.querySelector<HTMLElement>('[data-slot="app-main"]');
    if (!main) return;
    const onScroll = () => {
      const next = nextDockScroll(
        state.current,
        main.scrollTop,
        main.scrollHeight - main.clientHeight,
      );
      state.current = next;
      setCompact(next.compact);
    };
    main.addEventListener('scroll', onScroll, { passive: true });
    return () => main.removeEventListener('scroll', onScroll);
  }, []);
  const reset = () => {
    state.current = { ...state.current, compact: false, run: 0 };
    setCompact(false);
  };
  return [compact, reset];
}

function DockItem({
  entry,
  current,
  organizationSlug,
  onTap,
  count,
}: {
  entry: ShellNavEntry;
  current: boolean;
  organizationSlug: string;
  onTap: () => void;
  count: NavCount | undefined;
}) {
  const { t } = useTranslation(LAYOUT_NS);
  return (
    <Link
      to={entry.to}
      params={{ organizationSlug }}
      onClick={onTap}
      aria-current={current ? 'page' : undefined}
      data-slot="dock-item"
      data-testid={`nav-${entry.id}`}
      className={cn(
        'relative flex min-h-13 min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 py-1 transition-colors',
        // The active pill is the night surface's own ink turned over — white with
        // dark text in both themes, as the design's dark dock draws it.
        current
          ? 'bg-night-foreground text-night'
          : 'text-night-foreground/75 hover:text-night-foreground',
      )}
    >
      <entry.icon className="size-5 flex-none" aria-hidden />
      {count ? <NavBadge value={count} className="absolute end-1 -top-1" /> : null}
      <span
        data-slot="dock-label"
        className="text-tiny max-h-4 overflow-hidden leading-4 font-bold max-[23.375rem]:text-[0.625rem]"
      >
        {t(entry.labelKey, { ns: entry.labelNs })}
      </span>
    </Link>
  );
}

/**
 * The phone dock below `md` (H:1199–1213, H:1709–1720): the first two nav
 * items, a raised butter "+" (New automation → `ORG/automations/create`),
 * the last two. Labels always shown; it compacts on scroll and resets on a
 * tap. `data-slot="mobile-nav"` publishes its height to the bottom stack.
 * Automations and Inbox carry their counts, as in the top nav.
 */
export function Dock({
  nav,
  organizationSlug,
  counts = {},
}: {
  nav: ShellNav;
  organizationSlug: string;
  counts?: ShellNavCounts;
}) {
  const { t } = useTranslation(LAYOUT_NS);
  const router = useRouter();
  const [compact, reset] = useDockCompact();
  // The command palette dims the whole page; the night dock under its scrim still
  // read as live, so it steps aside while the palette is up.
  const paletteOpen = useUIStore((s) => s.commandPaletteOpen);
  const first = nav.items.slice(0, 2);
  const last = nav.items.slice(2, 4);
  const item = (entry: ShellNavEntry) => (
    <DockItem
      key={entry.id}
      entry={entry}
      current={entry === nav.current}
      organizationSlug={organizationSlug}
      onTap={reset}
      count={counts[entry.section]}
    />
  );
  return (
    <nav
      aria-label={t(LAYOUT_KEYS.app.shell.nav)}
      data-slot="mobile-nav"
      data-compact={compact || undefined}
      hidden={paletteOpen || undefined}
      className="z-shell pointer-events-none fixed inset-x-0 bottom-0 md:hidden"
    >
      <div
        data-slot="dock"
        data-testid="mobile-bottom-bar"
        className="bg-night text-night-foreground pointer-events-auto absolute inset-x-3 grid grid-cols-[1fr_1fr_4.25rem_1fr_1fr] items-center gap-0.5 rounded-2xl p-1.5 shadow-(--elevation-dock)"
      >
        {first.map(item)}
        <span className="flex justify-center">
          <button
            type="button"
            data-slot="dock-new"
            data-testid="dock-new-automation"
            aria-label={t(LAYOUT_KEYS.app.shell.newAutomation)}
            onClick={() => {
              reset();
              void router.navigate({
                href: `/organization/${organizationSlug}/automations/create`,
              });
            }}
            className="bg-tone-butter text-tone-butter-foreground border-hard -mt-7.5 flex size-15 cursor-pointer items-center justify-center rounded-xl border-2 shadow-[0_0_0_4px_var(--color-night),3px_4px_0_4px_var(--color-hard)]"
          >
            <Plus className="size-6" aria-hidden />
          </button>
        </span>
        {last.map(item)}
      </div>
    </nav>
  );
}
