import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';

import { useChannelAccountStore } from '@/shared/store/useChannelAccountStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import {
  type ConnectResult,
  finishConnect,
  type MetaReturn,
  pickAccounts,
  type PickResult,
  startConnect,
} from '../../connect.api.ts';
import { CONNECT_TIMING_MS } from '../../connect.constants.ts';
import {
  afterGrant,
  type ConnectErrorKind,
  errorKindOf,
  splitPick,
} from '../../connect.model.ts';
import type { ConnectSearch, ConnectStage } from '../../connect.search.ts';
import { connectReturnOf, stashConnectReturn } from '../../connect-return.ts';

/** The error stage's variant and the handle it names. */
export interface ConnectFailure {
  kind: ConnectErrorKind;
  handle?: string;
}

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

/** Pure: the sheet's address at a stage (Meta's `code` / `state` dropped once used). */
export function connectHref(
  slug: string,
  stage: ConnectStage,
  from: string | undefined,
): string {
  const params = new URLSearchParams({ stage });
  if (from) params.set('from', from);
  return `/organization/${slug}/connect?${params.toString()}`;
}

/** Pure: Meta's return as the callback body, or `null` when the URL carries none. */
export function metaReturnOf(search: ConnectSearch): MetaReturn | null {
  if (!search.state) return null;
  if (search.code) return { code: search.code, state: search.state };
  if (!search.error) return null;
  return {
    state: search.state,
    error: search.error,
    ...(search.error_reason ? { error_reason: search.error_reason } : {}),
    ...(search.error_description ? { error_description: search.error_description } : {}),
  };
}

/**
 * The connect flow (L30): the stage lives in `?stage=` (D7); what Meta shared and what was
 * added live here. Leaving for Meta stashes the return; the grant stage finishes the login
 * once (idempotent per login state); one free account skips Choose.
 */
export function useConnectFlow(search: ConnectSearch) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const organizationId = useOrganizationStore((state) => state.organizationId);
  const slug = useOrganizationStore((state) => state.organizationSlug) ?? '';
  const selectAccount = useChannelAccountStore((state) => state.selectAccount);
  const [result, setResult] = useState<ConnectResult | null>(null);
  const [connecting, setConnecting] = useState<string[]>([]);
  const [picked, setPicked] = useState<PickResult[]>([]);
  const [later, setLater] = useState<string[]>([]);
  const [failure, setFailure] = useState<ConnectFailure | null>(null);
  const [reconnected, setReconnected] = useState<number | null>(null);
  const [going, setGoing] = useState(false);
  const granted = useRef<string | null>(null);

  const stage: ConnectStage = search.stage ?? 'intro';
  const go = (next: ConnectStage) =>
    void navigate({ href: connectHref(slug, next, search.from), replace: true });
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
    if (stage !== 'grant') return;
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
        const next = afterGrant(answer);
        if (next.next === 'error') fail({ kind: next.kind, handle: next.handle });
        else if (next.next === 'reconnected') {
          setReconnected(next.count);
          go('done');
        } else if (next.next === 'choose') go('choose');
        else {
          setConnecting(next.ids);
          go('connecting');
        }
      } catch (error) {
        fail({ kind: errorKindOf(error) });
      }
    })();
    // `search` is read once per state; `go` / `fail` are stable enough for a one-shot step.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, search.state]);

  // The connecting stage: add the picked accounts, each row shown at least 450ms.
  const connectingKey = connecting.join(',');
  useEffect(() => {
    if (stage !== 'connecting' || !result?.connectionId || connecting.length === 0)
      return;
    const connectionId = result.connectionId;
    let alive = true;
    void (async () => {
      try {
        const [results] = await Promise.all([
          pickAccounts(connectionId, connecting),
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
        if (alive) fail({ kind: errorKindOf(error) });
      }
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, connectingKey, result?.connectionId]);

  const start = async () => {
    setGoing(true);
    try {
      const url = await startConnect();
      stashConnectReturn(connectReturnOf(slug, search.from));
      window.location.assign(url);
    } catch (error) {
      setGoing(false);
      fail({ kind: errorKindOf(error) });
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
    start,
    connect,
    toIntro: () => go('intro'),
  };
}
