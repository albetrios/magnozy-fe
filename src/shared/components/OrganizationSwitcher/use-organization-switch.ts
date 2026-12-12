import { useNavigate } from '@tanstack/react-router';
import { useRef, useState } from 'react';

import { organizationHome, organizationPicker } from '@/lib/routes/index.ts';
import { notifyError, reportError } from '@/shared/errors/errorHandler.ts';
import { useWorkspaceSwitchStore } from '@/shared/store/useWorkspaceSwitchStore/index.ts';
import type { OrganizationSummary } from '@/shared/tenancy/me-context.ts';
import { switchToPersonal } from '@/shared/tenancy/switch.ts';

/**
 * Stable id for the switch-failed toast (house rule 7). Switching is a repeat-fire
 * control — a user whose first attempt failed will press again — so the second
 * failure must REPLACE the first message rather than stack another copy of it.
 */
export const ORG_SWITCH_TOAST_ID = 'organization-switch-failed';

/**
 * The switch itself, shared by both presentations: the controlled menu state,
 * which row's switch is in flight, and `selectOrg` — single-flight, with the
 * workspace-switch overlay, a reported and toasted failure, and the menu closed
 * only once a switch has landed.
 */
export function useOrganizationSwitch({
  activeId,
  personalOrganizations,
  onSwitched,
}: {
  activeId: string | undefined;
  personalOrganizations: boolean;
  onSwitched: (() => void) | undefined;
}) {
  /**
   * The menu is CONTROLLED so it can be closed once a switch settles.
   *
   * `onSelect` calls `preventDefault()` to hold the menu open for the whole
   * round trip (SHELL-2 — see `renderOrg`), but an uncontrolled menu has no
   * second half to that: nothing ever closed it again. Team → team is a param
   * change on the `$organizationSlug` shell this control lives inside, so the
   * component stays mounted and the menu was left hanging open over the
   * freshly-switched workspace. Radix still drives every OTHER open/close —
   * trigger, Escape, outside click, re-picking the active row — through
   * `onOpenChange`; this state only adds the missing close-on-success.
   */
  const [menuOpen, setMenuOpen] = useState(false);
  /**
   * WHICH row's switch is in flight — not just "a" switch, so the row the user
   * actually pressed is the one that spins.
   *
   * `disabled={isLoading}` only ever covered the INITIAL me/context load, so from
   * the user's side a switch was indistinguishable from a dead menu: the menu
   * closed and nothing moved for a whole network round trip. `switchToPersonal()`
   * resolves *before* any navigation starts, so the RouteProgressBar — the app's
   * usual "something is happening" signal — is still idle for that entire
   * window (SHELL-2).
   */
  const [switchingId, setSwitchingId] = useState<string | null>(null);
  /**
   * Synchronous single-flight latch (house rule 1). Switching re-mints the
   * GLOBAL access token, so two selections in the same frame — a double-tap, a
   * held Enter on a menu item — put two `/auth/switch-*` POSTs on the wire whose
   * round trips interleave. `switch.ts` already drops the *stale response* so the
   * wrong tenant can never win the token; this stops the second request being
   * made at all, which is the half a latest-wins generation counter cannot do.
   */
  const switchingRef = useRef(false);
  const navigate = useNavigate();
  const beginSwitch = useWorkspaceSwitchStore((state) => state.beginSwitch);
  const endSwitch = useWorkspaceSwitchStore((state) => state.endSwitch);

  async function applySelect(org: OrganizationSummary) {
    if (org.type === 'PERSONAL') {
      if (!personalOrganizations) return;
      await switchToPersonal();
      // A personal workspace has no workspace, so it lands on the picker —
      // its list and "Create organization" are the way back into one.
      // Awaited, not `void`: a navigation that rejects is the other half of
      // "and on failure, nothing happens ever" — fire-and-forget put it out of
      // reach of the catch below, so it could not be reported either.
      await navigate(organizationPicker());
      return;
    }
    if (org.slug) await navigate(organizationHome(org.slug));
  }

  function selectOrg(org: OrganizationSummary) {
    // Re-picking the current org is a no-op; it must not arm the latch.
    if (org.id === activeId) return;
    if (switchingRef.current) return;
    switchingRef.current = true;
    setSwitchingId(org.id);
    // Foreground feedback for the whole hop. The pressed row already shows a spinner, but the menu
    // closes over a screen still showing the OLD workspace's data while the guards, token re-mint
    // and queries land — so the answer to "did my click register?" was a row the user could no
    // longer see. Cleared in `finally`, on both outcomes.
    beginSwitch(org.name);

    applySelect(org)
      .then(() => {
        // The switch landed — now close the menu. It was held open for the
        // round trip on purpose (the pressed row IS the progress indicator),
        // but once the switch settles the user is looking at the destination
        // org with the menu still covering it.
        //
        // Deliberately in `.then` and NOT `.finally`: a FAILED switch keeps the
        // menu open so the retry is one click away rather than four, and so the
        // failure has somewhere to land other than a screen the user has
        // already been handed back.
        setMenuOpen(false);
        onSwitched?.();
      })
      .catch((error: unknown) => {
        // The bare `.catch(() => undefined)` was the bug: a failed switch looked
        // exactly like a slow one — no toast, no error, still on the old org, and
        // nothing in Sentry either. Both halves are restored here.
        reportError(error, {
          scope: 'organization-switcher',
          organizationId: org.id,
          organizationType: org.type,
        });
        notifyError(error, { id: ORG_SWITCH_TOAST_ID });
      })
      .finally(() => {
        endSwitch();
        /*
         * Released on BOTH outcomes, not just failure.
         *
         * Holding it after a success assumed the switcher was on its way out.
         * It is not: team → team is a param change on the `$organizationSlug`
         * shell, and this control lives in AppLayout INSIDE that shell, so
         * TanStack Router keeps it mounted. There is no effect resetting the
         * latch either — so the trigger stayed disabled with a spinner frozen
         * on the destination row, and the user could not switch again without
         * reloading the page. A `/suspended` redirect lands inside the same
         * shell and behaved identically.
         *
         * The double-submit guard this latch exists for is unaffected: it is
         * held for the whole round trip, and by the time it releases the token
         * is re-minted and `activeId` has moved, so re-picking the row the user
         * just switched to is already a no-op above.
         */
        switchingRef.current = false;
        setSwitchingId(null);
      });
  }

  return { menuOpen, setMenuOpen, switchingId, selectOrg };
}
