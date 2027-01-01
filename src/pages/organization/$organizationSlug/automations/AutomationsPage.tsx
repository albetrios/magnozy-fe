import { Outlet, useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { OnboardingLandingLazy } from '@/shared/components/OnboardingLanding/index.ts';
import { RetryError } from '@/shared/components/RetryError/index.ts';
import { SkeletonRows } from '@/shared/components/SkeletonRows/index.ts';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { useChannelAccounts } from '@/shared/hooks/useChannelAccounts/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import {
  AUTOMATIONS_KEYS as KEYS,
  AUTOMATIONS_NS,
  AUTOMATIONS_TEST_IDS,
} from './automations.constants.ts';
import { AutomationsHero } from './components/AutomationsHero/index.ts';
import { AutomationsHome } from './components/AutomationsHome/index.ts';
import { ControlRail } from './components/ControlRail/index.ts';
import { ListEmpty } from './components/ListState/index.ts';
import { automationHrefs } from './shared/automation-hrefs.ts';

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
      className="mx-auto w-full max-w-[86.25rem] px-4 pb-24 md:px-6 md:pb-32"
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
  const account = useChannelAccounts();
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
    // No account yet: the list as it will look — zero hero, rail, empty card. A member who
    // cannot connect gets the shell's "still being set up" notice (SetupNotice).
    const connect = () => void navigate({ href: automationHrefs.connect(base) });
    const idle = () => undefined;
    return (
      <>
        <AutomationsHero live={0} runs={0} handle={null} />
        <ControlRail
          status={undefined}
          health={undefined}
          sort="newest"
          query=""
          counts={{
            all: 0,
            live: 0,
            notAnswering: 0,
            paused: 0,
            draft: 0,
            stopped: 0,
          }}
          hasProblems={false}
          canCreate={canConnect}
          onStatus={idle}
          onHealth={idle}
          onSort={idle}
          onQuery={idle}
          onNew={connect}
        />
        <ListEmpty
          variant="fresh"
          title={t(KEYS.empty.freshTitle)}
          body={canConnect ? t(KEYS.list.noAccountAdminBody) : t(KEYS.list.noAccountBody)}
          action={
            canConnect
              ? {
                  label: t(KEYS.list.noAccountCta),
                  onClick: connect,
                  testId: AUTOMATIONS_TEST_IDS.connect,
                }
              : undefined
          }
        />
      </>
    );
  }
  return (
    <AutomationsHome
      // What this visit hid or opened belongs to one account: a switch starts afresh (#33).
      key={account.current.id}
      account={account.current}
      base={base}
      access={{ canCreate, canWrite, canDelete }}
    />
  );
}
