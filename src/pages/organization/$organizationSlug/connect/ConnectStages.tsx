import { useTranslation } from 'react-i18next';

import { ChooseStage } from './components/ChooseStage/index.ts';
import { DoneStage } from './components/DoneStage/index.ts';
import { ErrorStage } from './components/ErrorStage/index.ts';
import { IntroStage } from './components/IntroStage/index.ts';
import { ProgressStage } from './components/ProgressStage/index.ts';
import {
  CONNECT_KEYS as KEYS,
  CONNECT_NS,
  CONNECT_TEST_IDS as IDS,
} from './connect.constants.ts';
import { handleOf } from './connect.model.ts';
import type { useConnectFlow } from './hooks/useConnectFlow/index.ts';

export interface ConnectStagesProps {
  flow: ReturnType<typeof useConnectFlow>;
  onDifferentLogin: () => void;
  onOpen: () => void;
  onClose: () => void;
}

/** The stage on screen, by `?stage=`. */
export function ConnectStages({
  flow,
  onDifferentLogin,
  onOpen,
  onClose,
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
      const title =
        handles.length === 1
          ? t(KEYS.connecting.titleOne, { handle: handles[0] })
          : t(KEYS.connecting.titleMany, { count: handles.length });
      return (
        <ProgressStage
          testId={IDS.stage('connecting')}
          kicker={t(KEYS.connecting.kicker)}
          title={title}
          rows={handles.map((handle) => ({
            id: handle,
            label: `${handle} · ${t(KEYS.connecting.row)}`,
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
          later={flow.later}
          onOpen={onOpen}
          onAnother={flow.toIntro}
          onClose={onClose}
        />
      );
    case 'error':
      return (
        <ErrorStage
          kind={flow.failure?.kind ?? 'failed'}
          handle={flow.failure?.handle}
          onRetry={restart}
          onBack={flow.toIntro}
        />
      );
    default:
      return (
        <IntroStage
          going={flow.going}
          onStart={restart}
          onDifferentLogin={onDifferentLogin}
        />
      );
  }
}
