import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';

import { CONNECT_TIMING_MS } from '@/shared/channel-connect/channel-connect.constants.ts';
import {
  type ConnectResult,
  finishConnect,
  pickAccounts,
  type PickResult,
  type SharedAccount,
  startConnect,
} from '@/shared/channel-connect/connect-api.ts';
import {
  afterGrant,
  type ConnectErrorKind,
  errorKindOf,
  missingPermissionsOfError,
  splitPick,
} from '@/shared/channel-connect/connect-model.ts';
import {
  connectPreviewEnabled,
  previewSeedOf,
} from '@/shared/channel-connect/connect-preview.ts';
import {
  type ConnectReturn,
  stashConnectReturn,
} from '@/shared/channel-connect/connect-return.ts';
import {
  type ConnectFlowSearch,
  type ConnectStage,
  metaReturnOf,
} from '@/shared/channel-connect/connect-stage.ts';
import { useChannelAccountStore } from '@/shared/store/useChannelAccountStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

/** The error stage's variant and the handle it names. */
export interface ConnectFailure {
  kind: ConnectErrorKind;
  handle?: string;
  /** `perm`: the permissions Meta said were switched off. */
  missing?: string[];
  /** `noacct`: the business portfolio Meta looked in, when known. */
  business?: string;
  /** `oneelse`: the workspace the account already answers in, when known. */
  workspace?: string;
}

/** Pure: a refused call as the error stage's variant, with the permissions it names. */
const failureOf = (error: unknown): ConnectFailure => ({
  kind: errorKindOf(error),
  missing: missingPermissionsOfError(error),
});

/**
 * Options for `useConnectFlow`: the page's search, its stage addresses, the return stash
 * and the hook that runs before Meta's login.
 */
export interface ConnectFlowOptions {
  /** The page's search: the stage and Meta's return. */
  search: ConnectFlowSearch;
  /** The page's own address at a stage (the sheet, or `/onboarding?stage=`). */
  stageHref: (stage: ConnectStage) => string;
  /** Where Meta's answer comes back to — stashed right before leaving. */
  returnTo: () => ConnectReturn;
  /**
   * Runs before Meta's login address is asked for. Onboarding creates and activates its
   * workspace here: magnozy-be connects for the active team organization only.
   */
  prepare?: () => Promise<void>;
  /**
   * `false` while the workspace the login belongs to is not active yet (onboarding after
   * Meta's full-page return): the grant stage waits instead of finishing for another one.
   */
  ready?: boolean;
  /** The workspace the added account is selected in; defaults to the org store's. */
  organizationId?: string | null;
}

/** Pure: the sample's pick — every ticked account added, named by its shared username. */
const previewPicksOf = (
  ids: readonly string[],
  accounts: readonly SharedAccount[],
): PickResult[] =>
  ids.map((id) => ({
    providerAccountId: id,
    result: 'connected' as const,
    channelAccountId: null,
    handle: accounts.find((item) => item.providerAccountId === id)?.username ?? null,
  }));

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

/**
 * The connect flow (L30, shared with onboarding's inline connect in L18): the stage lives in
 * `?stage=` (D7); what Meta shared and what was added live here. Leaving for Meta stashes the
 * return; the grant stage finishes the login once (idempotent per login state); one free
 * account skips Choose.
 */
export function useConnectFlow({
  search,
  stageHref,
  returnTo,
  prepare,
  ready = true,
  organizationId: organizationIdOption,
}: ConnectFlowOptions) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const storeOrganizationId = useOrganizationStore((state) => state.organizationId);
  const organizationId = organizationIdOption ?? storeOrganizationId;
  const selectAccount = useChannelAccountStore((state) => state.selectAccount);
  const stage: ConnectStage = search.stage ?? 'intro';
  // A sample scenario (localhost debug only): every stage opens without a Meta login.
  const preview = connectPreviewEnabled() ? search.preview : undefined;
  const [seed] = useState(() => (preview ? previewSeedOf(preview, stage) : null));
  const [result, setResult] = useState<ConnectResult | null>(seed?.result ?? null);
  const [connecting, setConnecting] = useState<string[]>(seed?.connecting ?? []);
  const [picked, setPicked] = useState<PickResult[]>(seed?.picked ?? []);
  const [later, setLater] = useState<string[]>(seed?.later ?? []);
  const [failure, setFailure] = useState<ConnectFailure | null>(seed?.failure ?? null);
  const [reconnected, setReconnected] = useState<number | null>(
    seed?.reconnected ?? null,
  );
  const [going, setGoing] = useState(seed?.going ?? false);
  /** Whether Choose was shown — onboarding auto-continues only an account Meta shared alone. */
  const [chose, setChose] = useState(false);
  const granted = useRef<string | null>(null);

  const hrefOf = (next: ConnectStage) => {
    const href = stageHref(next);
    if (!preview) return href;
    return `${href}${href.includes('?') ? '&' : '?'}preview=${preview}`;
  };
  const go = (next: ConnectStage) => void navigate({ href: hrefOf(next), replace: true });
  const fail = (value: ConnectFailure) => {
    setFailure(value);
    go('error');
  };

  const connect = (ids: readonly string[]) => {
    if (ids.length === 0) return;
    const { now, later: rest } = splitPick(ids);
    setConnecting(now);
    setLater(rest);
    go('connecting');
  };

  // The grant stage: finish Meta's login once per state, then move on.
  useEffect(() => {
    if (stage !== 'grant' || !ready || preview) return;
    const body = metaReturnOf(search);
    if (!body) {
      if (granted.current === null) fail({ kind: 'expired' });
      return;
    }
    if (granted.current === body.state) return;
    granted.current = body.state;
    void (async () => {
      try {
        const answer = await finishConnect(body);
        setResult(answer);
        // The page behind the sheet read these accounts as broken: read everything again.
        if (answer.outcome === 'reconnected') void queryClient.invalidateQueries();
        const next = afterGrant(answer, search.reconnect);
        if (next.next === 'error') fail({ kind: next.kind, handle: next.handle });
        else if (next.next === 'reconnected') {
          setReconnected(next.count);
          go('done');
        } else if (next.next === 'choose') {
          setChose(true);
          go('choose');
        } else {
          setConnecting(next.ids);
          go('connecting');
        }
      } catch (error) {
        fail(failureOf(error));
      }
    })();
    // `search` is read once per state; `go` / `fail` are stable enough for a one-shot step.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, search.state, ready]);

  // The connecting stage: add the picked accounts, each row shown at least 450ms.
  const connectingKey = connecting.join(',');
  useEffect(() => {
    if (stage !== 'connecting' || !result?.connectionId || connecting.length === 0)
      return;
    if (preview) {
      // The sample adds what was ticked; a stage opened straight from the URL holds.
      if (seed?.connecting.length) return;
      const timer = window.setTimeout(() => {
        setPicked(previewPicksOf(connecting, result.accounts));
        go('done');
      }, CONNECT_TIMING_MS.perAccount * connecting.length);
      return () => window.clearTimeout(timer);
    }
    const connectionId = result.connectionId;
    let alive = true;
    void (async () => {
      try {
        const [results] = await Promise.all([
          pickAccounts({
            connectionId,
            ids: connecting,
            loginState: granted.current ?? connectionId,
          }),
          wait(CONNECT_TIMING_MS.perAccount * connecting.length),
        ]);
        if (!alive) return;
        setPicked(results);
        const first = results.find(
          (item) => item.result === 'connected' && item.channelAccountId,
        );
        if (first?.channelAccountId && organizationId)
          selectAccount(organizationId, first.channelAccountId);
        // The accounts list, the shell's identity menu and the automations scope all change.
        void queryClient.invalidateQueries();
        go('done');
      } catch (error) {
        if (alive) fail(failureOf(error));
      }
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, connectingKey, result?.connectionId]);

  const start = async () => {
    setGoing(true);
    if (preview) {
      // The sample stands in for Meta's round trip: back with the scenario's accounts.
      await wait(1000);
      setGoing(false);
      go(result ? 'choose' : 'grant');
      return;
    }
    try {
      if (prepare) await prepare();
      const url = await startConnect();
      stashConnectReturn(returnTo());
      window.location.assign(url);
    } catch (error) {
      setGoing(false);
      fail(failureOf(error));
    }
  };

  // A reload past the grant stage has lost what Meta shared: start over.
  const lost =
    (stage === 'choose' && !result) ||
    (stage === 'connecting' && connecting.length === 0) ||
    (stage === 'done' && picked.length === 0 && reconnected === null) ||
    (stage === 'error' && !failure);

  return {
    stage: lost ? ('intro' as const) : stage,
    result,
    connecting,
    picked,
    later,
    failure,
    reconnected,
    going,
    chose,
    start,
    connect,
    toIntro: () => go('intro'),
  };
}

/** The flow a page drives its stages with. */
export type ConnectFlow = ReturnType<typeof useConnectFlow>;
