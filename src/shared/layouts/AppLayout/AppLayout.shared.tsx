import { Outlet } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { platformConfig } from '@/core/config/env.ts';
import { PageTransition } from '@/lib/animations/PageTransition.tsx';
import { isApplePlatform } from '@/lib/apple-platform.ts';
import { ERRORS_KEYS, ERRORS_NS } from '@/lib/i18n/errors.constants.ts';
import { cn } from '@/lib/utils.ts';
import { preloadCommandPalette } from '@/shared/components/CommandPalette/index.ts';
import { SectionErrorBoundary } from '@/shared/components/WidgetErrorBoundary/index.ts';
import type { AppNavEntry } from '@/shared/hooks/useAppNav/index.ts';
import { Search } from '@/shared/icons/index.ts';
import { LAYOUT_KEYS, LAYOUT_NS } from '@/shared/layouts/layout.constants.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { useUIStore } from '@/shared/store/useUIStore/index.ts';
import {
  layoutMainClassName,
  resolveEffectiveLayoutWidth,
} from '@/shared/theme/layout-width.ts';

/** The nav entries a shell draws (`useAppNav`). */
export type NavItems = readonly AppNavEntry[];

/** "Skip to main content" — the shell's first focus stop. */
export function SkipLink() {
  const { t } = useTranslation(LAYOUT_NS);
  return (
    <a
      href="#main-content"
      className="focus:bg-background focus:text-foreground focus:z-page sr-only focus:not-sr-only focus:absolute focus:p-4 focus:underline"
    >
      {t(LAYOUT_KEYS.a11y.skipToMain)}
    </a>
  );
}

/**
 * The ⌘K search (D1): a 44px icon button before the bell and You, on every
 * viewport. Its name is the screen-reader words "Search or jump to (⌘K)";
 * the shortcut is `aria-keyshortcuts`. ⌘K / Ctrl+K keep opening the palette
 * from anywhere (`CommandPaletteLazy`).
 */
export function SearchTrigger({ className }: { className?: string }) {
  const { t } = useTranslation(LAYOUT_NS);
  const isMac = isApplePlatform();
  const open = () => useUIStore.getState().setCommandPaletteOpen(true);
  const keys = LAYOUT_KEYS.app.sectionBar;
  return (
    <button
      type="button"
      onClick={open}
      onMouseEnter={preloadCommandPalette}
      onFocus={preloadCommandPalette}
      aria-keyshortcuts={isMac ? 'Meta+K' : 'Control+K'}
      title={t(isMac ? keys.searchTitleMac : keys.searchTitleWindows)}
      data-testid="search-trigger"
      className={cn(
        'text-foreground hover:bg-muted flex size-11 flex-none cursor-pointer items-center justify-center rounded-md transition-colors',
        className,
      )}
    >
      <Search className="size-5 flex-none" aria-hidden />
      <span className="sr-only">{t(keys.searchLabel)}</span>
    </button>
  );
}

/**
 * Scroll offset carried across a remount of `<main>`.
 *
 * A Retry on the shell's error boundary rebuilds the shell, and with it this
 * `<main>` — the browser has nothing to restore and the user is thrown back to
 * the top of a page they were reading (SHELL-1). Module scope, not state: it
 * must outlive the component that is being replaced.
 *
 * Outliving the component also meant outliving the SESSION. Signing out and
 * signing back in as somebody else left the fresh session being chase-scrolled
 * to the previous user's offset for the whole restore window below, on a page
 * they had never scrolled. A logout now clears it — see
 * {@link bindScrollResetToSession}.
 */
let lastMainScrollTop = 0;

/** How long a restore keeps chasing content that is still rendering in. */
const SCROLL_RESTORE_WINDOW_MS = 1500;

let scrollResetBound = false;

/**
 * Drop the carried offset when the session ends.
 *
 * Every local logout path — the Account menu, a dead/expired session, the
 * cross-tab logout broadcast — funnels through the auth service's
 * `clearLocalAuthState()`, and its one effect observable from here is
 * `useAuthStore.clearAuth()`. Watching that one transition therefore covers all
 * of them without this shell having to know about any of them — a plain
 * subscription to the auth store's transition.
 *
 * Bound once from the first `AppMain` mount and deliberately never unbound. The
 * offset it guards cannot be non-zero unless `AppMain` has mounted, so binding
 * on mount misses nothing; keeping the subscription alive afterwards is what
 * makes it correct, because the logout it has to hear is usually the same event
 * that unmounts `AppMain` (a subscription owned by the effect would be torn
 * down in that same teardown), and a cross-tab logout can arrive while this tab
 * already sits on `/login` with no shell mounted at all.
 */
function bindScrollResetToSession(): void {
  if (scrollResetBound) return;
  scrollResetBound = true;
  useAuthStore.subscribe((state, prev) => {
    if (prev.isAuthenticated && !state.isAuthenticated) lastMainScrollTop = 0;
  });
}

/**
 * The scrolling content region (the routed page). `flush` drops the page
 * padding for screens that lay out their own gutters (the organization screens)
 * and keeps only the phone tab bar's clearance. The email notice
 * is the shell's, drawn as a pill in its notice stack.
 */
export function AppMain({ flush = false }: { flush?: boolean } = {}) {
  const { t } = useTranslation(ERRORS_NS);
  const mainRef = useRef<HTMLElement>(null);
  const layoutWidth = resolveEffectiveLayoutWidth(platformConfig.layoutWidthForced);

  useEffect(() => {
    bindScrollResetToSession();
    const el = mainRef.current;
    if (!el) return;
    const target = lastMainScrollTop;
    let restoring = target > 0;
    let written: number | null = null;
    let observer: ResizeObserver | undefined;
    let frame = 0;
    const deadline = performance.now() + SCROLL_RESTORE_WINDOW_MS;

    const stop = () => {
      restoring = false;
      observer?.disconnect();
    };

    // One assignment is not enough: the routed island remounts with the shell,
    // so at this instant its content can still be short and `scrollTop` clamps
    // back to 0. Re-apply while the content grows into the offset.
    const apply = () => {
      if (!restoring) return;
      // Someone moved it who is not us — the user wins, stop restoring.
      if (written !== null && el.scrollTop !== written) return stop();
      el.scrollTop = target;
      written = el.scrollTop;
      if (written >= target || performance.now() > deadline) stop();
    };

    // Save continuously rather than on unmount: during a remount React can
    // mount the replacement before the outgoing instance's cleanup runs, and a
    // value written then arrives one commit too late to be read.
    const onScroll = () => {
      if (restoring || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        lastMainScrollTop = el.scrollTop;
      });
    };
    el.addEventListener('scroll', onScroll, { passive: true });

    apply();
    if (restoring && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(apply);
      observer.observe(el);
      if (el.firstElementChild) observer.observe(el.firstElementChild);
    }

    return () => {
      el.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, []);

  return (
    <main
      id="main-content"
      ref={mainRef}
      // `app-main`: index.css extends the bottom padding by the consent card's
      // height on phones. `sm:pb-20` is not redundant — `sm:p-6` resets every
      // side, and the tab bar this padding clears stays until `md`.
      data-slot="app-main"
      className={
        flush
          ? 'flex min-h-0 flex-1 flex-col overflow-y-auto pb-[calc(var(--floating-bottom-offset,0rem)+env(safe-area-inset-bottom))]'
          : '3xl:p-8 flex-1 overflow-y-auto p-4 pb-20 sm:p-6 sm:pb-20 md:pb-6'
      }
      data-testid="main-content"
      data-layout-width={layoutWidth}
      data-flush={flush || undefined}
    >
      {/* A flush section fills `<main>` exactly, so the page's 6px rise would push
          it past the bottom and flash `<main>`'s scrollbar for the length of
          the motion. While the rise plays (`data-replaying`, set by
          `useReplayedAnimation`) the frame clips its vertical overflow — `clip`,
          not `hidden`: no new scroll container, sticky headers keep sticking —
          and lets go the moment it settles, so a section taller than a short
          screen still scrolls. */}
      <div
        className={cn(
          layoutMainClassName(layoutWidth),
          flush && 'flex min-h-0 flex-1 flex-col has-[>[data-replaying]]:overflow-y-clip',
        )}
      >
        <SectionErrorBoundary
          title={t(ERRORS_KEYS.widget.pageContent)}
          testId="page-content-error"
        >
          {/* The rise keeps no transform once it ends (fill backwards, not both): a held
              `translateY(0)` makes this wrapper the containing block of every `fixed`
              child, which collapsed the full-bleed status pages (403, paused) to nothing. */}
          <PageTransition
            className={cn(
              '[animation-fill-mode:backwards]',
              flush && 'flex min-h-0 flex-1 flex-col',
            )}
          >
            <Outlet />
          </PageTransition>
        </SectionErrorBoundary>
      </div>
    </main>
  );
}
