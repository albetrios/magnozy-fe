/** The sheet's stages that live in the URL (D7: `?stage=`). */
export const CONNECT_STAGES = [
  'intro',
  'grant',
  'choose',
  'connecting',
  'done',
  'error',
] as const;
export type ConnectStage = (typeof CONNECT_STAGES)[number];

/** `ORG/connect` search: the stage, Meta's return (`code` + `state`, or `error`), and where to close to. */
export interface ConnectSearch {
  stage?: ConnectStage;
  code?: string;
  state?: string;
  error?: string;
  error_reason?: string;
  error_description?: string;
  /** The in-app page the sheet was opened over; closing goes back there. */
  from?: string;
}

const text = (value: unknown, max: number): string | undefined =>
  typeof value === 'string' && value.length > 0 && value.length <= max
    ? value
    : undefined;

/** Only an in-app organization path, never an outside address. */
const internalPath = (value: unknown): string | undefined => {
  const path = text(value, 300);
  return path?.startsWith('/organization/') && !path.startsWith('//') ? path : undefined;
};

/** Pure: the route's `validateSearch` — unknown or oversized values are dropped. */
export function validateConnectSearch(search: Record<string, unknown>): ConnectSearch {
  const stage = CONNECT_STAGES.find((value) => value === search.stage);
  return {
    stage,
    code: text(search.code, 2000),
    state: text(search.state, 64),
    error: text(search.error, 100),
    error_reason: text(search.error_reason, 100),
    error_description: text(search.error_description, 500),
    from: internalPath(search.from),
  };
}
