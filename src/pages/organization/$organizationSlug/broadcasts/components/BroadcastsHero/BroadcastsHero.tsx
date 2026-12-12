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

const STICKERS: readonly { icon: AppIcon; tone: Tone; tilt: string }[] = [
  { icon: Megaphone, tone: 'butter', tilt: '-rotate-6' },
  { icon: Users, tone: 'mint', tilt: 'rotate-3 translate-y-3' },
  { icon: Calendar, tone: 'sky', tilt: '-rotate-3' },
  { icon: Send, tone: 'blush', tilt: 'rotate-6 translate-y-2' },
];

/** One highlighted run of the headline (a marker swipe in a tone). */
function Mark({ tone, children }: { tone: Tone; children: string }) {
  return (
    <mark className={cn('rounded-lg px-1.5 text-inherit', TONE_CLASSES[tone].bg)}>
      {children}
    </mark>
  );
}

/**
 * The broadcasts hero (broadcasts.md › Hero): "{N} broadcasts on the way,
 * {N people} reached so far." in two highlighted runs, the delivery note for
 * the active account, a sticker cluster from 768px — and, for viewers, the
 * read-only banner under it.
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
      className="flex flex-col gap-4 pt-6 pb-2"
    >
      <div className="flex items-start gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <h1 className="font-heading text-3xl leading-tight font-extrabold tracking-tight md:text-5xl lg:text-6xl">
            <Mark tone="mint">{going}</Mark> <Mark tone="blush">{reachedText}</Mark>
          </h1>
          <p className="text-muted-foreground max-w-[54rem] text-base">
            {handle ? t(KEYS.sub, { handle }) : t(KEYS.subNoHandle)}
          </p>
        </div>
        <div aria-hidden="true" className="hidden flex-none grid-cols-2 gap-2 md:grid">
          {STICKERS.map(({ icon: Icon, tone, tilt }) => (
            <span
              key={tone}
              className={cn(
                'grid size-14 place-items-center rounded-2xl',
                TONE_CLASSES[tone].surface,
                tilt,
              )}
            >
              <Icon className="size-6" />
            </span>
          ))}
        </div>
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
