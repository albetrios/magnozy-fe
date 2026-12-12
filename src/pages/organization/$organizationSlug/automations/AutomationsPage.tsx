import { Outlet, useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { EmptyState, EmptyStateAction } from '@/shared/components/EmptyState/index.ts';
import { OnboardingLandingLazy } from '@/shared/components/OnboardingLanding/index.ts';
import { RetryError } from '@/shared/components/RetryError/index.ts';
import { SkeletonRows } from '@/shared/components/SkeletonRows/index.ts';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { InstagramGlyph } from '@/shared/icons/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import {
  AUTOMATIONS_KEYS as KEYS,
  AUTOMATIONS_NS,
  AUTOMATIONS_TEST_IDS,
} from './automations.constants.ts';
import { AutomationsHome } from './components/AutomationsHome/index.ts';
import { automationHrefs } from './shared/automation-hrefs.ts';
import { useCurrentChannelAccount } from './shared/hooks/useCurrentChannelAccount/index.ts';

/**
 * The app's home (`ORG/automations`, L24, D69). Resolves the current Instagram account, then
 * renders the list ({@link AutomationsHome}); without an account it is the "still being set
 * up" state with Connect for admins. The create picker and the builder are child routes
 * rendered into the `<Outlet/>` over the list.
 */
export function AutomationsPage() {
  const slug = useOrganizationStore((state) => state.organizationSlug);
  const base = `/organization/${slug ?? ''}`;
  return (
    <div
      data-testid={AUTOMATIONS_TEST_IDS.page}
      className="mx-auto w-full max-w-7xl px-4 pb-24 md:px-8"
    >
      <AccountGate base={base} />
      <Outlet />
      {/* Right after onboarding: confetti and the coach marks (L18). */}
      <OnboardingLandingLazy />
    </div>
  );
}

function AccountGate({ base }: { base: string }) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  const navigate = useNavigate();
  const account = useCurrentChannelAccount();
  const canCreate = useCan({ permission: 'automation:create' });
  const canWrite = useCan({ permission: 'automation:update' });
  const canDelete = useCan({ permission: 'automation:delete' });
  const canConnect = useCan({ permission: 'channel-account:manage' });

  if (account.isLoading) {
    return (
      <SkeletonRows rows={3} shimmer label={t(KEYS.list.loading)} className="mt-10" />
    );
  }
  if (account.isError) {
    return (
      <div className="mt-10" data-testid={AUTOMATIONS_TEST_IDS.retry}>
        <RetryError message={t(KEYS.list.error)} onRetry={account.refetch} />
      </div>
    );
  }
  if (!account.current) {
    return (
      <EmptyState
        headingLevel={1}
        tone="peach"
        icon={<InstagramGlyph />}
        title={t(KEYS.list.noAccountTitle)}
        description={t(KEYS.list.noAccountBody)}
        action={
          canConnect ? (
            <EmptyStateAction
              icon={null}
              data-testid={AUTOMATIONS_TEST_IDS.connect}
              onClick={() => void navigate({ href: automationHrefs.connect(base) })}
            >
              {t(KEYS.list.noAccountCta)}
            </EmptyStateAction>
          ) : undefined
        }
      />
    );
  }
  return (
    <AutomationsHome
      account={account.current}
      base={base}
      access={{ canCreate, canWrite, canDelete }}
    />
  );
}
