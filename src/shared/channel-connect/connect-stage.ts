import type { MetaReturn } from './connect-api.ts';
import { type ConnectPreview, connectPreviewOf } from './connect-preview.ts';

/**
 * The connect flow's stages (D7: they live in the URL as `?stage=`), shared by the connect
 * sheet (`ORG/connect`) and onboarding's inline connect (`/onboarding?stage=`).
 */
const CONNECT_STAGES = [
  'intro',
  'grant',
  'choose',
  'connecting',
  'done',
  'error',
] as const;
/** One of the channel connect flow's stages. */
export type ConnectStage = (typeof CONNECT_STAGES)[number];

/** What a page's search carries for the flow: the stage and Meta's return. */
export interface ConnectFlowSearch {
  stage?: ConnectStage;
  code?: string;
  state?: string;
  error?: string;
  error_reason?: string;
  error_description?: string;
  /** The login repairs a connected business (Settings › Reconnect) rather than adding accounts. */
  reconnect?: boolean;
  /** A sample scenario for the stage (`connect-preview.ts`); read only with devtools on. */
  preview?: ConnectPreview;
}

const text = (value: unknown, max: number): string | undefined =>
  typeof value === 'string' && value.length > 0 && value.length <= max
    ? value
    : undefined;

/** Pure: the flow's part of a route's `validateSearch` — unknown or oversized values dropped. */
export function validateConnectFlowSearch(
  search: Record<string, unknown>,
): ConnectFlowSearch {
  return {
    stage: CONNECT_STAGES.find((value) => value === search.stage),
    code: text(search.code, 2000),
    state: text(search.state, 64),
    error: text(search.error, 100),
    error_reason: text(search.error_reason, 100),
    error_description: text(search.error_description, 500),
    // The router reads `reconnect=true` as a boolean.
    reconnect: search.reconnect === true || search.reconnect === 'true' || undefined,
    preview: connectPreviewOf(search.preview),
  };
}

/** Pure: Meta's return as the callback body, or `null` when the URL carries none. */
export function metaReturnOf(search: ConnectFlowSearch): MetaReturn | null {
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
