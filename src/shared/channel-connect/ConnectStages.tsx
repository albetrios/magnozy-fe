import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import {
  CONNECT_KEYS as KEYS,
  CONNECT_NS,
  CONNECT_TEST_IDS as IDS,
} from '@/shared/channel-connect/channel-connect.constants.ts';
import { ChooseStage } from '@/shared/channel-connect/components/ChooseStage/index.ts';
import { DoneStage } from '@/shared/channel-connect/components/DoneStage/index.ts';
import { ErrorStage } from '@/shared/channel-connect/components/ErrorStage/index.ts';
import { IntroStage } from '@/shared/channel-connect/components/IntroStage/index.ts';
import { ProgressStage } from '@/shared/channel-connect/components/ProgressStage/index.ts';
import { handleOf } from '@/shared/channel-connect/connect-model.ts';
import type { ConnectFlow } from '@/shared/channel-connect/useConnectFlow/index.ts';

/**
 * Props for the connect flow's stage switcher: the flow, its open, close and
 * different-login handlers, and onboarding's inline variant.
 */
export interface ConnectStagesProps {
  flow: ConnectFlow;
  onDifferentLogin: () => void;
  onOpen: () => void;
  onClose: () => void;
  /**
   * Live accounts already in the workspace (the intro's copy and count line); left out while
   * the account list is still loading, so the intro never shows a count it does not know.
   */
  connectedCount?: number;
  /**
   * Onboarding's inline variant (L18): "Continue" on Done, "Back" on the error stage, and
   * the auto-continue line. The intro is the onboarding step's own.
   */
  inline?: {
    continueLabel: string;
    backLabel: string;
    status?: ReactNode;
    onHold?: () => void;
  };
}

/** Pure: the handles a reconnect brought back (the accounts already in this workspace). */
function reconnectedHandlesOf(result: ConnectFlow['result']): string[] {
  return (result?.accounts ?? [])
    .filter((account) => account.state === 'connected_here')
    .map(handleOf);
}

/** The stage on screen, by `?stage=`. */
export function ConnectStages({
  flow,
  onDifferentLogin,
  onOpen,
  onClose,
  connectedCount,
  inline,
}: ConnectStagesProps) {
  const { t } = useTranslation(CONNECT_NS);
  const restart = () => void flow.start();
  switch (flow.stage) {
    case 'grant':
      return (
        <ProgressStage
          testId={IDS.stage('grant')}
          kicker={t(KEYS.grant.kicker)}
          title={t(KEYS.grant.title)}
          lead={t(KEYS.grant.body)}
          rows={[
            { id: 'permission', label: t(KEYS.grant.permission), done: true },
            { id: 'looking', label: t(KEYS.grant.looking), done: false },
          ]}
        />
      );
    case 'choose':
      return (
        <ChooseStage
          accounts={flow.result?.accounts ?? []}
          businessName={flow.result?.businessName ?? null}
          insightsAllowed={flow.result?.insightsAllowed}
          onAdd={flow.connect}
          onBack={flow.toIntro}
          onShareMore={restart}
        />
      );
    case 'connecting': {
      const handles = flow.connecting.map((id) => {
        const account = flow.result?.accounts.find(
          (item) => item.providerAccountId === id,
        );
        return handleOf(account ?? { username: null, providerAccountId: id });
      });
      const lead =
        handles.length === 1
          ? t(KEYS.connecting.titleOne, { handle: handles[0] })
          : t(KEYS.connecting.titleMany, { count: handles.length });
      return (
        <ProgressStage
          testId={IDS.stage('connecting')}
          kicker={t(KEYS.connecting.kicker)}
          title={t(KEYS.connecting.title)}
          lead={lead}
          rows={handles.map((handle) => ({
            id: handle,
            label: handle,
            note: t(KEYS.connecting.row),
            done: false,
          }))}
        />
      );
    }
    case 'done':
      return (
        <DoneStage
          picked={flow.picked}
          reconnected={flow.reconnected}
          reconnectedHandles={reconnectedHandlesOf(flow.result)}
          later={flow.later}
          onOpen={onOpen}
          onAnother={flow.toIntro}
          onClose={onClose}
          businessName={flow.result?.businessName ?? null}
          insightsAllowed={flow.result?.insightsAllowed}
          inline={inline}
        />
      );
    case 'error':
      return (
        <ErrorStage
          {...(flow.failure ?? { kind: 'failed' })}
          onRetry={restart}
          onBack={flow.toIntro}
          backLabel={inline?.backLabel}
        />
      );
    default:
      return (
        <IntroStage
          going={flow.going}
          connectedCount={connectedCount}
          onStart={restart}
          onDifferentLogin={onDifferentLogin}
        />
      );
  }
}
