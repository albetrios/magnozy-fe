import {
  type ConnectFlowSearch,
  type ConnectStage,
  validateConnectFlowSearch,
} from '@/shared/channel-connect/connect-stage.ts';

export { type ConnectStage };

/** `ORG/connect` search: the stage, Meta's return (`code` + `state`, or `error`), and where to close to. */
export interface ConnectSearch extends ConnectFlowSearch {
  /** The in-app page the sheet was opened over; closing goes back there. */
  from?: string;
}

/** The longest `from` kept: a Settings page opened over a list with a long, encoded search. */
const FROM_MAX_LENGTH = 2000;

/** Only an in-app organization path, never an outside address. */
const internalPath = (value: unknown): string | undefined => {
  if (typeof value !== 'string' || value.length === 0 || value.length > FROM_MAX_LENGTH) {
    return undefined;
  }
  return value.startsWith('/organization/') && !value.startsWith('//')
    ? value
    : undefined;
};

/** Pure: the route's `validateSearch` — unknown or oversized values are dropped. */
export function validateConnectSearch(search: Record<string, unknown>): ConnectSearch {
  return { ...validateConnectFlowSearch(search), from: internalPath(search.from) };
}
