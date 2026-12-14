import { lazy, Suspense, useEffect, useState } from 'react';

import { ensureNamespace } from '@/lib/i18n/load-namespace.ts';
import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';
import { onceAsync } from '@/lib/lazy-module.ts';
import { SectionErrorBoundary } from '@/shared/components/WidgetErrorBoundary/index.ts';
import { useLocaleStore } from '@/shared/store/useLocaleStore/index.ts';
import { useOnboardingStore } from '@/shared/store/useOnboardingStore/index.ts';

// The coach copy lives in the `onboarding` namespace, fetched with this chunk so a tip never
// draws a key on a page whose route did not load that namespace.
const loadLanding = onceAsync(async () => {
  const [, module] = await Promise.all([
    ensureNamespace(useLocaleStore.getState().locale, I18N_NAMESPACES.onboarding),
    import('./OnboardingLanding.tsx'),
  ]);
  return module;
});

const Landing = lazy(() => loadLanding().then((m) => ({ default: m.OnboardingLanding })));

/**
 * The onboarding landing (confetti + coach marks), off every other load: it is fetched only
 * when the wizard has just handed over to the automations list (L18). Failure is silent — the
 * list is what matters; the boundary still reports.
 */
export function OnboardingLandingLazy() {
  // Read once on mount: the landing clears itself as soon as it shows.
  const [landing] = useState(() => useOnboardingStore.getState().landing);
  // A quiet landing (the builder, the connect sheet) shows nothing: just spend it.
  useEffect(() => {
    if (landing?.kind === 'quiet') useOnboardingStore.getState().setLanding(null);
  }, [landing]);
  if (!landing || landing.kind === 'quiet') return null;
  return (
    <SectionErrorBoundary title="onboarding-landing" variant="silent">
      <Suspense fallback={null}>
        <Landing landing={landing} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
