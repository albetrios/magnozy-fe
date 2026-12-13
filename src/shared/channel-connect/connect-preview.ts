import { platformConfig } from '@/core/config/env.ts';

import type { ConnectResult, PickResult, SharedAccount } from './connect-api.ts';
import type { ConnectErrorKind } from './connect-model.ts';
import type { ConnectStage } from './connect-stage.ts';

/**
 * Sample answers for every stage of the connect flow (`?stage=…&preview=…`), so each stage can
 * be opened and checked against the design without a Meta login. Only with `VITE_DEVTOOLS` (the
 * localhost debug switch, refused on hosted deploys): production never reads `preview`.
 */
const CONNECT_PREVIEWS = [
  'redirecting',
  'one',
  'several',
  'many',
  'none',
  'empty',
  'reconnect',
  'cancel',
  'noacct',
  'expired',
  'perm',
  'msgs',
  'oneelse',
  'nonew',
  'failed',
] as const;
/** One sample scenario of the connect flow. */
export type ConnectPreview = (typeof CONNECT_PREVIEWS)[number];

/** Whether this build may read `?preview=` (the localhost debug switch). */
export const connectPreviewEnabled = (): boolean => platformConfig.devtools;

/** Pure: the preview a search value names, or `undefined`. */
export function connectPreviewOf(value: unknown): ConnectPreview | undefined {
  return CONNECT_PREVIEWS.find((preview) => preview === value);
}

const account = (
  id: string,
  username: string,
  state: SharedAccount['state'],
  more: Partial<SharedAccount>,
): SharedAccount => ({
  providerAccountId: id,
  username,
  pictureUrl: null,
  state,
  ...more,
});

/** The prototype's four shared accounts (choose-several, H:8301). */
const SEVERAL: SharedAccount[] = [
  account('preview-atelier', 'nora.atelier', 'connected_here', {
    accountType: 'business',
    displayName: 'Nora Atelier',
    followers: 12_000,
  }),
  account('preview-shop', 'nora.shop', 'free', {
    accountType: 'creator',
    displayName: 'Nora Shop',
    followers: 3800,
  }),
  account('preview-market', 'nora.market', 'free', {
    accountType: 'business',
    displayName: null,
    followers: 940,
  }),
  account('preview-popup', 'nora.popup', 'connected_elsewhere', {
    accountType: 'personal',
    displayName: 'Nora Pop-up',
    followers: 210,
  }),
];

/** Twelve free accounts — more than one pick adds (choose-many). */
const MANY: SharedAccount[] = Array.from({ length: 12 }, (_, index) =>
  account(`preview-many-${index}`, `nora.store.${index + 1}`, 'free', {
    accountType: index % 3 === 0 ? 'creator' : 'business',
    displayName: `Nora Store ${index + 1}`,
    followers: 400 + index * 130,
  }),
);

const result = (accounts: SharedAccount[]): ConnectResult => ({
  outcome: 'connected',
  connectionId: 'preview-connection',
  accounts,
  reconnectedCount: 0,
  businessName: 'Nora Atelier',
  insightsAllowed: true,
});

const picked = (item: SharedAccount, outcome: PickResult['result']): PickResult => ({
  providerAccountId: item.providerAccountId,
  result: outcome,
  channelAccountId: outcome === 'connected' ? `${item.providerAccountId}-account` : null,
  handle: item.username,
});

/** What a preview seeds the flow with. */
export interface PreviewSeed {
  result: ConnectResult | null;
  connecting: string[];
  picked: PickResult[];
  later: string[];
  failure: { kind: ConnectErrorKind; handle?: string } | null;
  reconnected: number | null;
  going: boolean;
}

const ERROR_KINDS: readonly ConnectErrorKind[] = [
  'cancel',
  'noacct',
  'expired',
  'perm',
  'msgs',
  'oneelse',
  'nonew',
  'failed',
];

const isErrorKind = (value: string): value is ConnectErrorKind =>
  ERROR_KINDS.some((kind) => kind === value);

/** Pure: the sample state a preview opens the given stage with. */
export function previewSeedOf(preview: ConnectPreview, stage: ConnectStage): PreviewSeed {
  const seed: PreviewSeed = {
    result: null,
    connecting: [],
    picked: [],
    later: [],
    failure: null,
    reconnected: null,
    going: preview === 'redirecting',
  };
  if (isErrorKind(preview)) {
    return {
      ...seed,
      failure: {
        kind: preview,
        handle: preview === 'oneelse' ? '@nora.atelier' : undefined,
      },
    };
  }
  if (preview === 'reconnect') return { ...seed, reconnected: 3 };
  const [here, shop, market, popup] = SEVERAL;
  if (!(here && shop && market && popup)) return seed;
  switch (preview) {
    case 'one':
      return {
        ...seed,
        result: result([shop]),
        connecting: stage === 'connecting' ? [shop.providerAccountId] : [],
        picked: [picked(shop, 'connected')],
      };
    case 'several':
      return {
        ...seed,
        result: result(SEVERAL),
        connecting:
          stage === 'connecting'
            ? [shop.providerAccountId, market.providerAccountId]
            : [],
        picked: [
          picked(shop, 'connected'),
          picked(market, 'connected'),
          picked(here, 'already_connected'),
          picked(popup, 'connected_elsewhere'),
        ],
      };
    case 'many':
      return { ...seed, result: result(MANY) };
    case 'none':
      return { ...seed, result: result([here, popup]) };
    case 'empty':
      return { ...seed, result: result([]) };
    default:
      return seed;
  }
}
