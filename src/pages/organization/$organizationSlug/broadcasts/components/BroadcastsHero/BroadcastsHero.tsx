import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import type { Tone } from '@/shared/api/app/app-schema.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import {
  type AppIcon,
  Calendar,
  Eye,
  Megaphone,
  Send,
  Users,
} from '@/shared/icons/index.ts';
import { useMyOrganizationSummaries } from '@/shared/tenancy/my-organization-summaries.ts';

import {
  BROADCASTS_KEYS,
  BROADCASTS_NS,
  BROADCASTS_TEST_IDS,
} from '../../broadcasts.constants.ts';

const KEYS = BROADCASTS_KEYS.hero;

/**
 * The four stickers, placed as the prototype places them in its 340×210 art box (the same
 * box as the automations hero): size, spot, tilt, icon size, corner and a bob that starts at
 * a different point for each.
 */
const STICKERS: readonly {
  icon: AppIcon;
  tone: Tone;
  spot: string;
  tile: string;
  bob: string;
}[] = [
  {
    icon: Megaphone,
    tone: 'mint',
    spot: 'start-[1.125rem] top-[2.125rem]',
    tile: 'size-28 -rotate-9 rounded-4xl [&_svg]:size-13.5',
    bob: '',
  },
  {
    icon: Users,
    tone: 'blush',
    spot: 'start-[9.25rem] top-1.5',
    tile: 'size-21.5 rotate-8 rounded-3xl [&_svg]:size-10.25',
    bob: '[animation-delay:-1400ms]',
  },
  {
    icon: Send,
    tone: 'lavender',
    spot: 'start-[12.875rem] top-24',
    tile: 'size-24.5 -rotate-4 rounded-3xl [&_svg]:size-11',
    bob: '[animation-delay:-2600ms]',
  },
  {
    icon: Calendar,
    tone: 'butter',
    spot: 'start-[7.375rem] top-34',
    tile: 'size-13.5 rotate-12 rounded-lg [&_svg]:size-6',
    bob: '[animation-delay:-800ms]',
  },
];

/** One highlighted run of the headline (a tilted marker swipe in a tone). */
function Mark({ tone, tilt, children }: { tone: Tone; tilt: string; children: string }) {
  return (
    <mark
      className={cn(
        'inline-block rounded-sm px-[0.16em] text-inherit',
        TONE_CLASSES[tone].bg,
        tilt,
      )}
    >
      {children}
    </mark>
  );
}

/**
 * The broadcasts hero (broadcasts.md › Hero): "{N broadcasts} on the way, {N people} reached
 * so far." with the two counts highlighted, the delivery note for the active account, the
 * bobbing sticker art from 768px — and, for viewers, the read-only banner under it.
 */
export function BroadcastsHero({
  onTheWay,
  reached,
  handle,
  canWrite,
}: {
  onTheWay: number;
  reached: number;
  handle: string | null;
  canWrite: boolean;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  const { formatNumber } = useLocaleFormat();
  const organizations = useMyOrganizationSummaries().data ?? [];
  const workspace =
    organizations.find((organization) => organization.isActive)?.name ?? '';
  const going =
    onTheWay === 0
      ? t(KEYS.goingNone)
      : t(KEYS.going, { count: onTheWay, formattedCount: formatNumber(onTheWay) });
  const reachedText = t(KEYS.reached, {
    count: reached,
    formattedCount: formatNumber(reached),
  });

  return (
    <header
      data-testid={BROADCASTS_TEST_IDS.hero}
      className="relative flex flex-col gap-4 pt-6 pb-2 md:pt-10"
    >
      <div className="flex min-w-0 flex-col gap-3.5 ps-4 md:max-w-[min(56.25rem,calc(100%-20.625rem))]">
        <h1 className="font-heading text-[1.75rem] leading-[1.08] font-extrabold tracking-[-0.045em] text-balance md:text-[3.5rem] md:leading-[1.04]">
          <Mark tone="mint" tilt="-rotate-[1.4deg]">
            {going}
          </Mark>{' '}
          {t(KEYS.goingRest, { count: onTheWay })}{' '}
          <Mark tone="blush" tilt="rotate-[1.1deg]">
            {reachedText}
          </Mark>{' '}
          {t(KEYS.reachedRest)}
        </h1>
        <p className="text-muted-foreground text-[0.96875rem] leading-normal">
          {handle ? t(KEYS.sub, { handle }) : t(KEYS.subNoHandle)}
        </p>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-8.5 top-5.5 hidden h-52.5 w-85 md:block"
      >
        {STICKERS.map(({ icon: Icon, tone, spot, tile, bob }) => (
          <span
            key={tone}
            className={cn(
              'motion-safe:animate-bob absolute motion-safe:[animation-duration:4600ms]',
              spot,
              bob,
            )}
          >
            <span
              className={cn(
                'text-foreground flex items-center justify-center',
                TONE_CLASSES[tone].bg,
                tile,
              )}
            >
              <Icon />
            </span>
          </span>
        ))}
      </div>
      {canWrite ? null : (
        <p
          data-testid={BROADCASTS_TEST_IDS.viewer}
          className="bg-muted text-muted-foreground text-caption flex items-center gap-2 rounded-xl px-3 py-2"
        >
          <Eye aria-hidden className="size-4 flex-none" />
          {t(BROADCASTS_KEYS.viewer, { workspace })}
        </p>
      )}
    </header>
  );
}
