import { useNavigate, useRouter, useRouterState } from '@tanstack/react-router';
import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';

import { ORGANIZATION } from '@/core/config/constants.ts';
import { onceAsync, useRetryableLazy } from '@/lib/lazy-module.ts';
import { cn } from '@/lib/utils.ts';
import { ANALYTICS_EVENTS } from '@/shared/analytics/analytics.constants.ts';
import { captureAnalyticsEvent } from '@/shared/analytics/capture.ts';
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetTitle,
} from '@/shared/components/BottomSheet/index.ts';
import { useEnterAnimationProps } from '@/shared/components/LazyOverlay/lazy-surface-context.ts';
import { PanelSkeleton } from '@/shared/components/PanelSkeleton/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { SectionErrorBoundary } from '@/shared/components/WidgetErrorBoundary/index.ts';
import { useAccessResolved } from '@/shared/hooks/useCan/index.ts';
import { useDeploymentFlags } from '@/shared/hooks/useDeploymentFlags/index.ts';
import { useMeContext } from '@/shared/hooks/useMeContext/index.ts';
import { useUnsavedChangesGuard } from '@/shared/hooks/useUnsavedChangesGuard/index.ts';
import { ChevronLeft, X } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import {
  SETTINGS_KEYS,
  SETTINGS_NS,
  SETTINGS_SECTION_LABEL_KEYS,
} from './settings.constants.ts';
import { SettingsDirtyProvider, useSettingsDirty } from './settings-dirty.tsx';
import {
  isBareSettingsHash,
  isCanonicalSettingsHash,
  isSettingsHash,
  parseSettingsHash,
  settingsHash,
} from './settings-hash.ts';
import { useSettingsSectionHeading, useWorkspaceName } from './settings-heading.ts';
import { useSettingsNavDecorations } from './settings-nav-decorations.tsx';
import {
  firstVisibleSettingsSection,
  visibleSettingsNavGroups,
} from './settings-nav-visibility.ts';
import {
  isSettingsSectionAvailable,
  resolveSettingsSection,
  type SettingsResolveContext,
} from './settings-resolve.ts';
import { closesByGoingBack, trackSettingsReturn } from './settings-return.ts';
import { SettingsSectionContext } from './settings-section-context.ts';
import type { SettingsSectionRef } from './settings-sections.ts';
import { SettingsNav } from './SettingsNav.tsx';
import { SettingsSectionHeader } from './SettingsPanelShell.tsx';

/** A non-biller asking for Billing (D63). */
function isBillingDenied(ref: SettingsSectionRef, ctx: SettingsResolveContext): boolean {
  return ref.section === 'billing' && !isSettingsSectionAvailable(ref, ctx);
}

/**
 * {@link resolveSettingsSection}, except that a non-biller who opens Billing lands on
 * General (D63, H:7514) rather than the first section.
 */
function resolveWithBillingFallback(
  ref: SettingsSectionRef,
  ctx: SettingsResolveContext,
  fallback: SettingsSectionRef,
): SettingsSectionRef {
  if (!isBillingDenied(ref, ctx)) return resolveSettingsSection(ref, ctx, fallback);
  const general: SettingsSectionRef = { scope: 'organization', section: 'general' };
  return isSettingsSectionAvailable(general, ctx) ? general : fallback;
}

/** The toast that tells a non-biller why Billing did not open — once per open. */
function useBillingDeniedToast(denied: boolean) {
  const { t } = useTranslation(SETTINGS_NS);
  const workspace = useWorkspaceName();
  const shown = useRef(false);
  useEffect(() => {
    if (!denied || shown.current) return;
    shown.current = true;
    notify.info(t(SETTINGS_KEYS.frame.billingDenied, { workspace }));
  }, [denied, t, workspace]);
}

/**
 * Global settings sheet — ONE bottom sheet for "You" + "Workspace" settings (launch
 * D22, D52, D53: 1040 × 88dvh, 28px top radius, grab bar, 340ms slide-up; 768–899 a
 * full-height sheet; ≤767 the whole screen, list → page push 320ms / pop 300ms),
 * driven by the URL hash (`#settings/<scope>/<section>`), mounted once on the
 * root route so it overlays any page without unmounting it. Deep links
 * reproduce page + drawer, refresh keeps the section, back/Esc closes.
 *
 * Route guards never see hashes: auth, organization-context, and permission
 * gating all happen here (settings-permissions.ts). routing-and-tenancy.md §7.
 */
export function SettingsModal() {
  return (
    <SettingsDirtyProvider>
      <SettingsModalBody />
    </SettingsDirtyProvider>
  );
}

/**
 * Which settings section to show, and which nav groups exist yet: derived from the URL hash, the
 * session, the active organization, and whether me/context and the permission set have answered.
 * Also keeps the hash canonical and reports each section view.
 */
function useSettingsSection() {
  const hash = useRouterState({ select: (s) => s.location.hash });
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const organizationId = useOrganizationStore((s) => s.organizationId);
  const permissions = useOrganizationStore((s) => s.permissions);
  // Active org type (PERSONAL/TEAM) drives which org sections EXIST — so until
  // me/context answers, the shape of this modal is unknown. Read the whole
  // query, not just its data: `undefined` is "still loading", and treating it
  // as "everything is allowed" is what made the Organization group appear and
  // then vanish, and a deep link open the members panel and then swap itself
  // for a fallback (SET-15).
  const meContext = useMeContext();
  const orgType = meContext.data?.activeOrganization?.type;
  // The OTHER half of "do we know the shape of this modal yet": which sections
  // the user may open comes from the org store's permission set, and entering an
  // organization clears that set (`ensurePermissionsFor` → `clearPermissions()`)
  // a beat before the real one lands. For that beat `permissions` is `[]` —
  // which means "not known yet", not "you may do nothing" (SET-23; it is what
  // `useAccessResolved` exists to tell apart). Reading it as an answer hid the
  // Organization group, resolved `#settings/organization/general` to the
  // fallback, and let the effect below REWRITE THE URL to `account/profile` —
  // permanently, 19 ms after the deep link and ~50 ms before the permissions
  // arrived. me/context was already correct (`TEAM`) the whole time.
  const accessResolved = useAccessResolved();
  // …unless there is nothing to wait for. The permission set is DERIVED from
  // me/context (`deriveOrgContext`), so when that settled without data — a failed
  // fetch — no answer is ever coming: do not hang on the skeleton, fall back to
  // permission-only gating with whatever the store holds, as the modal always has.
  const contextReady = !meContext.isPending && (accessResolved || !meContext.data);
  const deploymentFlags = useDeploymentFlags();
  const navigate = useNavigate();

  const parsed = isAuthenticated ? parseSettingsHash(hash) : null;
  const hasOrganizationContext =
    !!organizationId && organizationId !== ORGANIZATION.LOCALHOST_FALLBACK;
  const navCtx = useMemo(
    () => ({
      hasOrganizationContext,
      orgType,
      teamOrganizations: deploymentFlags.teamOrganizations,
      role: user?.role ?? ('user' as const),
      permissions,
    }),
    [
      deploymentFlags.teamOrganizations,
      hasOrganizationContext,
      orgType,
      permissions,
      user?.role,
    ],
  );
  const visibleGroups = useMemo(() => visibleSettingsNavGroups(navCtx), [navCtx]);
  const readyGroups = contextReady
    ? visibleGroups
    : visibleGroups.filter((group) => group.scope === 'account');
  const fallbackSection = useMemo(
    () => firstVisibleSettingsSection(visibleGroups),
    [visibleGroups],
  );
  let active = parsed;
  if (parsed && contextReady) {
    active = resolveWithBillingFallback(parsed, navCtx, fallbackSection);
  }
  useBillingDeniedToast(!!parsed && contextReady && isBillingDenied(parsed, navCtx));
  const scope = active?.scope;
  const section = active?.section;

  useLayoutEffect(() => {
    if (!(contextReady && active && isSettingsHash(hash))) return;
    if (isCanonicalSettingsHash(hash, active)) return;
    void navigate({
      to: '.',
      hash: settingsHash(active.scope, active.section, active.detail),
      search: (prev) => prev,
      replace: true,
    });
  }, [active, contextReady, hash, navigate]);

  // Hash changes are invisible to pageview analytics — emit explicitly.
  useEffect(() => {
    if (scope && section) {
      captureAnalyticsEvent(ANALYTICS_EVENTS.settingsSectionViewed, { scope, section });
    }
  }, [scope, section]);

  return { active, readyGroups, contextReady };
}

/** The discard prompt's test ids (`settings-discard-*`, as the Settings specs name them). */
const SETTINGS_DISCARD_TEST_IDS = {
  dialog: 'settings-discard-dialog',
  cancel: 'settings-discard-stay',
  accept: 'settings-discard-leave',
} as const;

/** Below 900px Settings shows the list OR a page (H:1165–1176). */
type SettingsView = 'list' | 'page';
/** Which way the last list ↔ page move went: a page pushes in, the list pops back. */
type SettingsPush = 'in' | 'out' | null;

/**
 * Open with focus on the sheet itself, not its first control: the design opens with the
 * search field and the back chevron at rest (no focus ring), and the first Tab still
 * lands on the search field.
 */
function focusSheetOnOpen(event: Event) {
  event.preventDefault();
  const sheet = event.target;
  if (sheet instanceof HTMLElement) sheet.focus({ preventScroll: true });
}

function SettingsModalBody() {
  const { t } = useTranslation(SETTINGS_NS);
  const enterAnimation = useEnterAnimationProps();
  const { active, readyGroups, contextReady } = useSettingsSection();
  const decorations = useSettingsNavDecorations(readyGroups);
  const isDirty = useSettingsDirty()?.isDirty ?? false;
  const { guardDialog, confirmDiscard } = useUnsavedChangesGuard({
    when: isDirty,
    testIds: SETTINGS_DISCARD_TEST_IDS,
  });
  const navigate = useNavigate();
  const router = useRouter();
  // The root's warm-up starts the Back record (`SettingsModalLazy`); when the warm-up failed and
  // Retry loaded this chunk, the modal's own mount starts it. Once per history (Round 2 #5).
  useLayoutEffect(() => {
    trackSettingsReturn(router.history);
  }, [router]);
  const hash = useRouterState({ select: (s) => s.location.hash });
  // `#settings` alone opens the list first on narrow screens; a deep link opens its
  // page (H:6377 vs H:6625). Read once, at open.
  const [view, setView] = useState<SettingsView>(() =>
    isBareSettingsHash(hash) ? 'list' : 'page',
  );
  const [push, setPush] = useState<SettingsPush>(null);
  const [pushCount, setPushCount] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);
  /** The phone bar's centred title fades in once the page scrolls past its h1 (md: 36–84px). */
  const [barTitleShown, setBarTitleShown] = useState(false);
  const heading = useSettingsSectionHeading(active?.section ?? 'profile');

  // Back only when the entry before is this page without Settings (an in-app
  // opener); a pasted link or bookmark clears the hash in place instead, so
  // closing never leaves the page Settings was opened on (Round 2 #5).
  const close = useCallback(() => {
    if (closesByGoingBack(router.history)) {
      router.history.back();
    } else {
      void navigate({ to: '.', hash: '', search: (prev) => prev, replace: true });
    }
  }, [navigate, router]);

  if (!active) return null;

  const guardedClose = () => confirmDiscard(close);

  // Section switches replace the history entry so a single Back closes the
  // modal from anywhere instead of replaying every visited section.
  const goTo = (next: SettingsSectionRef) => {
    confirmDiscard(() => {
      setView('page');
      setPush('in');
      setPushCount((n) => n + 1);
      panelRef.current?.scrollTo?.({ top: 0 });
      setBarTitleShown(false);
      void navigate({
        to: '.',
        hash: settingsHash(next.scope, next.section, next.detail),
        search: (prev) => prev,
        replace: true,
      });
    });
  };

  const backToList = () => {
    confirmDiscard(() => {
      setView('list');
      setPush('out');
      setPushCount((n) => n + 1);
    });
  };

  const narrowTitle = active.detail
    ? t(SETTINGS_KEYS.frame.eyebrowDetail)
    : heading.title;

  return (
    <>
      <BottomSheet
        open
        handleOnly
        onOpenChange={(open) => {
          if (!open) guardedClose();
        }}
      >
        <BottomSheetContent
          size="wide"
          aria-describedby={undefined}
          data-testid="settings-modal"
          data-stview={view}
          // Its placeholder already slid up: no second entrance, on any viewport.
          style={enterAnimation.style}
          onOpenAutoFocus={focusSheetOnOpen}
          overlayClassName="backdrop-blur-xs"
          className={cn(
            'bg-background outline-none min-[56.25rem]:h-[88dvh]',
            // The grab bar floats over the frame (9px from the top), as the design's `::before` does — it
            // takes no row, so the rail and the panel start at the sheet's edge (H:1135).
            '[&>[data-slot=pill]]:absolute [&>[data-slot=pill]]:inset-x-0 [&>[data-slot=pill]]:top-2.25 [&>[data-slot=pill]]:z-20 [&>[data-slot=pill]]:my-0',
            // 768–899: a full-height sheet that keeps the top radius and grab bar (D53).
            'max-[56.25rem]:h-dvh max-[56.25rem]:max-h-dvh! max-[56.25rem]:max-w-none!',
            // ≤767: the whole screen — no radius, shadow or grab bar (H:1519–1520).
            'max-md:rounded-none! max-md:pt-[env(safe-area-inset-top,0rem)] max-md:shadow-none! max-md:[&>[data-slot=pill]]:hidden',
            'max-md:data-[state=open]:animate-sheet-slide!',
          )}
        >
          <BottomSheetTitle className="sr-only">
            {t(SETTINGS_KEYS.dialog.title)}
          </BottomSheetTitle>
          <div className="relative flex min-h-0 flex-1">
            <SettingsNav
              key={view === 'list' ? `list-${pushCount}` : 'rail'}
              groups={readyGroups}
              active={active}
              onSelect={goTo}
              onClose={guardedClose}
              decorations={decorations}
              className={cn(
                view === 'page' && 'max-[56.25rem]:hidden',
                push === 'out' &&
                  'max-md:animate-in max-md:fade-in-40 max-md:slide-in-from-start-[30%] motion-reduce:animate-none max-md:duration-300 max-md:ease-(--ease-pastel)',
              )}
            />
            <div
              ref={panelRef}
              key={view === 'page' ? `page-${pushCount}` : 'panel'}
              data-testid="settings-content"
              onScroll={(event) =>
                setBarTitleShown(event.currentTarget.scrollTop > BAR_TITLE_SCROLL)
              }
              className={cn(
                'relative min-w-0 flex-1 overflow-y-auto',
                'min-[56.25rem]:px-6 min-[56.25rem]:pt-5 min-[56.25rem]:pb-6',
                'max-[56.25rem]:px-4 max-[56.25rem]:pb-[calc(2.5rem+env(safe-area-inset-bottom,0rem))]',
                view === 'list' && 'max-[56.25rem]:hidden',
                push === 'in' &&
                  'max-md:animate-in max-md:slide-in-from-end motion-reduce:animate-none max-md:duration-320 max-md:ease-(--ease-pastel)',
              )}
            >
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={guardedClose}
                aria-label={t(SETTINGS_KEYS.frame.close)}
                data-testid="settings-close"
                className="text-muted-foreground absolute end-4.5 top-4.5 z-10 size-10 rounded-md max-[56.25rem]:hidden"
              >
                <X className="size-4.5" aria-hidden />
              </Button>
              <SettingsPageBar
                title={narrowTitle}
                titleShown={barTitleShown}
                onBack={backToList}
                onClose={guardedClose}
              />
              <SettingsSectionContext value={active}>
                {contextReady ? (
                  <ActivePanel
                    key={`${active.scope}/${active.section}/${active.detail ?? ''}`}
                    active={active}
                  />
                ) : (
                  <SettingsContentLoading active={active} />
                )}
              </SettingsSectionContext>
            </div>
          </div>
        </BottomSheetContent>
      </BottomSheet>

      {guardDialog}
    </>
  );
}

/** Scroll past which the phone bar shows its title — the middle of the md's 36–84px fade. */
const BAR_TITLE_SCROLL = 60;

/** The narrow page bar (H:2503, H:1543–1555): back · title · close, sticky. */
function SettingsPageBar({
  title,
  titleShown,
  onBack,
  onClose,
}: {
  title: string;
  /** Scrolled past the page's own h1 — until then the bar is empty in the middle. */
  titleShown: boolean;
  onBack: () => void;
  onClose: () => void;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  return (
    <div
      // ≤767 a 56px bar over a hairline with the page title; 768–899 (D53) a 62px
      // bar under the grab bar with "‹ Settings" and no title or hairline (H:1543–1555).
      className="bg-background border-border sticky top-0 z-10 -mx-4 mb-3 grid min-h-14 grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-center gap-2 border-b px-3 py-1.5 md:flex md:min-h-15.5 md:justify-between md:border-b-0 md:pt-3.5 min-[56.25rem]:hidden"
      data-testid="settings-page-bar"
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onBack}
        aria-label={t(SETTINGS_KEYS.frame.back)}
        data-testid="settings-back"
        className="text-accent-foreground size-11 rounded-md md:h-10 md:w-auto md:gap-1 md:ps-1 md:pe-2.5 md:text-[0.9375rem] md:font-bold"
      >
        <ChevronLeft className="size-5.5 rtl:rotate-180" aria-hidden />
        <span aria-hidden="true" className="hidden md:inline">
          {t(SETTINGS_KEYS.dialog.title)}
        </span>
      </Button>
      <span
        aria-hidden="true"
        data-shown={titleShown}
        className={cn(
          'font-heading truncate text-center text-[1.0625rem] leading-tight font-extrabold tracking-[-0.03em] transition-opacity duration-200 motion-reduce:transition-none max-md:block md:hidden',
          titleShown ? 'opacity-100' : 'opacity-0',
        )}
      >
        {title}
      </span>
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={onClose}
        aria-label={t(SETTINGS_KEYS.frame.close)}
        data-testid="settings-page-close"
        className="bg-card text-muted-foreground size-11 rounded-md md:size-10"
      >
        <X className="size-5.5" aria-hidden />
      </Button>
    </div>
  );
}

const PANEL_LOADERS = {
  profile: onceAsync(() =>
    import('./account/AccountProfilePanel.tsx').then((m) => ({
      default: m.AccountProfilePanel,
    })),
  ),
  account: onceAsync(() =>
    import('./account/AccountPanel.tsx').then((m) => ({ default: m.AccountPanel })),
  ),
  security: onceAsync(() =>
    import('./account/AccountSecurityPanel.tsx').then((m) => ({
      default: m.AccountSecurityPanel,
    })),
  ),
  sessions: onceAsync(() =>
    import('./account/AccountSessionsPanel.tsx').then((m) => ({
      default: m.AccountSessionsPanel,
    })),
  ),
  notifications: onceAsync(() =>
    import('./account/AccountNotificationsPanel.tsx').then((m) => ({
      default: m.AccountNotificationsPanel,
    })),
  ),
  appearance: onceAsync(() =>
    import('./account/AccountAppearancePanel.tsx').then((m) => ({
      default: m.AccountAppearancePanel,
    })),
  ),
  general: onceAsync(() =>
    import('./organization/OrganizationGeneralPanel.tsx').then((m) => ({
      default: m.OrganizationGeneralPanel,
    })),
  ),
  members: onceAsync(() =>
    import('./organization/OrganizationMembersPanel.tsx').then((m) => ({
      default: m.OrganizationMembersPanel,
    })),
  ),
  roles: onceAsync(() =>
    import('./organization/OrganizationRolesPanel.tsx').then((m) => ({
      default: m.OrganizationRolesPanel,
    })),
  ),
  billing: onceAsync(() =>
    import('./account/AccountBillingPanel.tsx').then((m) => ({
      default: m.AccountBillingPanel,
    })),
  ),
  'api-keys': onceAsync(() =>
    import('./organization/OrganizationIntegrationsPanel.tsx').then((m) => ({
      default: m.OrganizationIntegrationsPanel,
    })),
  ),
  'audit-log': onceAsync(() =>
    import('./organization/OrganizationAuditLogPanel.tsx').then((m) => ({
      default: m.OrganizationAuditLogPanel,
    })),
  ),
  'connected-accounts': onceAsync(() =>
    import('./organization/OrganizationConnectedAccountsPanel.tsx').then((m) => ({
      default: m.OrganizationConnectedAccountsPanel,
    })),
  ),
};

function SettingsContentLoading({ active }: { active: SettingsSectionRef }) {
  const { t } = useTranslation(SETTINGS_NS);
  const sectionLabel = t(SETTINGS_SECTION_LABEL_KEYS[active.section]);
  // The header is the section's own — title, sub line and meta from the same source
  // the panel draws it from — so when the panel arrives the header stays exactly as it
  // is (it used to be the nav label alone, and grew a line a beat later). The skeleton
  // below is the SAME component every panel draws while its own query resolves, so the
  // shell-to-panel handoff swaps identical markup instead of one shape for another.
  return (
    <div className="flex flex-col gap-4" data-testid="settings-content-loading">
      <SettingsSectionHeader section={active.section} />
      {/* No width override here. The panel below draws the SAME component when its
          own query resolves, so any difference between the two — a max-width, a
          gap — makes the handoff look like a second skeleton replacing the first,
          which is exactly what this was meant to stop. */}
      <PanelSkeleton name={sectionLabel} />
    </div>
  );
}

function ActivePanel({ active }: { active: SettingsSectionRef }) {
  const { t: tSettings } = useTranslation(SETTINGS_NS);
  const { Component: Panel, retry } = useRetryableLazy(PANEL_LOADERS[active.section]);
  const sectionLabel = tSettings(SETTINGS_SECTION_LABEL_KEYS[active.section]);

  return (
    <SectionErrorBoundary
      title={sectionLabel}
      testId={`settings-panel-error-${active.section}`}
      onReset={retry}
    >
      <Suspense fallback={<SettingsContentLoading active={active} />}>
        <Panel />
      </Suspense>
    </SectionErrorBoundary>
  );
}
