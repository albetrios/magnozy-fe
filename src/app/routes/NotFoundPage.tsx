import { useEffect } from 'react';

import { ERRORS_KEYS, ERRORS_NS } from '@/lib/i18n/errors.constants.ts';
import i18n from '@/lib/i18n/i18n.ts';
import { composePageTitle } from '@/lib/routes/page-head.ts';
import { CaptchaSlot } from '@/shared/auth/captcha/CaptchaSlot.tsx';
import {
  StatusHomeAction,
  StatusLayout,
  StatusMood,
} from '@/shared/components/StatusLayout/index.ts';
import { ThemeModeToggle } from '@/shared/components/ThemeModeToggle/index.ts';

/**
 * Page not found (page-not-found.md) — the `$` splat, the organization's `$`
 * splat and every `notFound()` (an unknown or inaccessible workspace slug, D48):
 * the full-bleed status layout in the 404 mood — "take me to that page",
 * "Page not found" — and "Back to automations" (signed out: "Back to sign in").
 */
export function Component() {
  // Set the title here, not only on the `$` route's head: notFound() thrown
  // from a beforeLoad guard renders via rootRoute.notFoundComponent, where
  // no route head applies — without this the previous page's title sticks
  // (and the RouteAnnouncer would announce that stale title).
  useEffect(() => {
    document.title = composePageTitle(
      i18n.t(ERRORS_KEYS.route.pageNotFound, { ns: ERRORS_NS }),
    );
  }, []);

  return (
    <StatusLayout testId="not-found-page" controls={<ThemeModeToggle surface="frame" />}>
      <div className="flex w-full flex-col items-center">
        <StatusMood
          mood="notFound"
          testId="status-notFound"
          actions={<StatusHomeAction testId="status-primary" />}
        />
        {/* An escalated background Turnstile challenge renders here, below the action,
            instead of floating anywhere on its own. */}
        <CaptchaSlot testId="not-found-captcha-slot" />
      </div>
    </StatusLayout>
  );
}
