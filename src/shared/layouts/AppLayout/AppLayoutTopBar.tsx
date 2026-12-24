import { useNavigate } from '@tanstack/react-router';

import { NotificationCenter } from '@/shared/components/NotificationCenter/index.ts';
import {
  AppMain,
  type NavItems,
  SearchTrigger,
} from '@/shared/layouts/AppLayout/AppLayout.shared.tsx';
import { Dock } from '@/shared/layouts/AppLayout/components/Dock/index.ts';
import { IdentityMenu } from '@/shared/layouts/AppLayout/components/IdentityMenu/index.ts';
import { LiveStats } from '@/shared/layouts/AppLayout/components/LiveStats/index.ts';
import { NoticeStack } from '@/shared/layouts/AppLayout/components/NoticeStack/index.ts';
import { PausedNote } from '@/shared/layouts/AppLayout/components/PausedNote/index.ts';
import { TopNav } from '@/shared/layouts/AppLayout/components/TopNav/index.ts';
import { YouMenu } from '@/shared/layouts/AppLayout/components/YouMenu/index.ts';
import { useShellData } from '@/shared/layouts/AppLayout/shell-counts.ts';
import { useShellNav } from '@/shared/layouts/AppLayout/shell-nav.ts';
import { useNavShortcuts } from '@/shared/layouts/AppLayout/shell-shortcuts.ts';

/**
 * The organization shell (launch KICKOFF §3.2, D23) — the app's one shell:
 * a top bar and, below `md`, the dock. No sidebar on any viewport.
 *
 * - From 900px the bar is a three-column grid with the nav truly centred;
 *   768–899 it is a flex row; below 768 it is a full-bleed 56px frosted bar.
 *   From `md` it is a card hung from the top (max 1380, radius 0 0 20 20).
 * - Identity button (workspace and account) · nav (with the live and
 *   unread counts) · live stats, or that the account is paused · search (⌘K, D1) · bell (D2) · You (D3).
 *   The product numbers come from {@link useShellData} (D77). "New automation" lives in the automations rail,
 *   not here.
 * - The notice stack and the dock sit along the bottom.
 * - Keys 1–4 open the four nav items (D25; `?` and ⌘K keep their own).
 */
export function TopBarShell({
  navItems,
  organizationSlug,
}: {
  navItems: NavItems;
  organizationSlug: string;
}) {
  const nav = useShellNav(navItems);
  const data = useShellData();
  const navigate = useNavigate();
  useNavShortcuts({
    itemCount: nav.items.length,
    onOpen: (index) => {
      const entry = nav.items[index];
      if (entry) void navigate({ to: entry.to, params: { organizationSlug } });
    },
  });
  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-hidden" data-shell="top-bar">
      <header
        data-slot="app-header"
        data-testid="header"
        className="bg-card/85 md:bg-card z-bar relative flex h-14 flex-none items-center gap-2 border-b px-3 backdrop-blur-lg backdrop-saturate-150 md:mx-auto md:h-auto md:w-[calc(100%-2*clamp(1rem,3.4vw,3.5rem))] md:max-w-[86.25rem] md:gap-4 md:rounded-b-2xl md:border md:border-t-0 md:px-4 md:py-2 md:backdrop-blur-none min-[56.25rem]:grid min-[56.25rem]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]"
      >
        {/* Below `md` the identity fills the bar; 768–899 the nav follows it and the
            controls take the slack (shell.md: flex with a spacer after the nav). */}
        <div className="flex min-w-0 flex-1 items-center md:flex-none min-[56.25rem]:flex-1">
          <IdentityMenu
            accounts={data.accounts}
            currentAccountId={data.currentAccountId}
          />
        </div>
        <TopNav nav={nav} organizationSlug={organizationSlug} counts={data.navCounts} />
        <div
          data-slot="header-controls"
          className="flex flex-none items-center justify-end gap-1 md:ms-auto md:gap-2.5"
        >
          {data.paused ? <PausedNote {...data.paused} /> : null}
          {data.totals && !data.paused ? (
            <LiveStats
              liveCount={data.totals.liveCount}
              runsStarted={data.totals.runsStarted}
            />
          ) : null}
          <SearchTrigger />
          <NotificationCenter />
          <YouMenu />
        </div>
      </header>
      <AppMain flush={nav.current !== null} />
      <NoticeStack />
      <Dock nav={nav} organizationSlug={organizationSlug} counts={data.navCounts} />
    </div>
  );
}
